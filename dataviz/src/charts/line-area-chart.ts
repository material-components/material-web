import {TemplateResult, nothing, svg} from 'lit';
import {area, curveLinear, curveMonotoneX, curveStepAfter, line} from 'd3-shape';

import {token} from '../tokens/tokens.js';
import {CartesianChart, Plot, keyOf} from '../internal/cartesian-chart.js';
import type {AxisOptions, ChartOptions, DataRow, Poi} from '../internal/types.js';

export interface LineOptions extends ChartOptions {
  /** Interpolation (default `linear`). */
  curve?: 'linear' | 'monotone' | 'step';
  /** Show point markers (default: on for lines with ≤ 40 points, off for areas). */
  points?: {enabled?: boolean; radius?: number};
}

type Fill = 'none' | 'area' | 'stacked';
interface Pt { row: DataRow; dv: unknown; v: number; v0: number; v1: number }

const CURVES = {linear: curveLinear, monotone: curveMonotoneX, step: curveStepAfter};

/** Shared engine for line, area and stacked area. Vertical orientation only. */
export class LineChartBase extends CartesianChart {
  protected readonly chartType: string = 'Line chart';
  protected fill: Fill = 'none';
  protected override usePointScale = true;
  protected override includeZero = false;
  protected override hoverMode = 'nearest-x' as const;
  declare options: LineOptions;
  private readonly gradientPrefix = `m3-area-${Math.random().toString(36).slice(2, 8)}`;

  protected defaultAxes(): {left: AxisOptions; bottom: AxisOptions} {
    return {left: {mapsTo: 'value', scaleType: 'linear'}, bottom: {mapsTo: 'key', scaleType: 'labels'}};
  }

  /** Domain values in axis order, de-duplicated. */
  private domainValues(rows: DataRow[], domainOf: (r: DataRow) => unknown): unknown[] {
    const seen = new Map<string, unknown>();
    for (const r of rows) seen.set(keyOf(domainOf(r)), domainOf(r));
    const vals = [...seen.values()];
    if (this.axes.bottom.scaleType === 'labels') {
      const order = this.categories(domainOf);
      return vals.sort((a, b) => order.indexOf(String(a)) - order.indexOf(String(b)));
    }
    return vals.sort((a, b) => Number(a) - Number(b));
  }

  /** Per-group points; stacked areas accumulate in legend order. */
  private series(rows: DataRow[], domainOf: (r: DataRow) => unknown, valueOf: (r: DataRow) => number) {
    const keys = this.domainValues(rows, domainOf);
    const out = new Map<string, Pt[]>();
    const base = new Map<string, number>();
    for (const g of this.visibleGroups) {
      const byKey = new Map(rows.filter((r) => r.group === g).map((r) => [keyOf(domainOf(r)), r]));
      const pts: Pt[] = [];
      for (const dv of keys) {
        const row = byKey.get(keyOf(dv));
        if (!row && this.fill !== 'stacked') continue;
        const v = row ? valueOf(row) : 0;
        const v0 = this.fill === 'stacked' ? base.get(keyOf(dv)) ?? 0 : 0;
        const v1 = this.fill === 'stacked' ? v0 + v : v;
        if (this.fill === 'stacked') base.set(keyOf(dv), v1);
        pts.push({row: row ?? {group: g}, dv, v, v0, v1});
      }
      out.set(g, pts);
    }
    return {keys, out};
  }

  protected override valueExtent(rows: DataRow[], p: {valueOf(r: DataRow): number}): [number, number] {
    if (this.fill !== 'stacked') return super.valueExtent(rows, p);
    const {out} = this.series(rows, (r) => this.field(r, this.axes.bottom), p.valueOf);
    let max = 0, min = 0;
    for (const pts of out.values()) for (const q of pts) { max = Math.max(max, q.v1); min = Math.min(min, q.v1); }
    return [min, max];
  }

  protected drawSeries(p: Plot): {content: TemplateResult; pois: Poi[]} {
    const {keys, out} = this.series(this.visibleRows, p.domainOf, p.valueOf);
    const curve = CURVES[this.options.curve ?? 'linear'];
    const lineGen = line<Pt>().x((q) => p.dpos(q.dv)).y((q) => p.vpos(q.v1)).curve(curve);
    const areaGen = area<Pt>().x((q) => p.dpos(q.dv)).y0((q) => p.vpos(this.fill === 'stacked' ? q.v0 : Math.max(0, p.valueScale.domain()[0])))
      .y1((q) => p.vpos(q.v1)).curve(curve);
    const showPoints = this.options.points?.enabled ?? (this.fill === 'none' && keys.length <= 40);
    const r = this.options.points?.radius ?? 3;
    const active = this.activePoi;
    const fillOpacity = token(this.fill === 'stacked' ? 'stacked-area-opacity' : 'area-opacity');

    // Single areas fade toward the baseline so overlapping series stay readable.
    const gid = (g: string) => `${this.gradientPrefix}-${this.groups.indexOf(g)}`;
    const layers = [...out].map(([g, pts]) => {
      const c = this.colorOf(g);
      return svg`<g class=${this.markClass(g, undefined, {fade: true})}>
        ${this.fill === 'area' ? svg`<defs><linearGradient id=${gid(g)} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style="stop-color:${c};stop-opacity:${fillOpacity}"></stop>
            <stop offset="1" style="stop-color:${c};stop-opacity:0.02"></stop>
          </linearGradient></defs>` : nothing}
        ${this.fill !== 'none' ? svg`<path d=${areaGen(pts) ?? ''} style=${this.fill === 'area'
          ? `fill:url(#${gid(g)})` : `fill:${c};fill-opacity:${fillOpacity}`}></path>` : nothing}
        <path d=${lineGen(pts) ?? ''} style="fill:none;stroke:${c};stroke-width:2;stroke-linejoin:round;stroke-linecap:round"></path>
        ${pts.map((q) => {
          const on = active?.key === keyOf(q.dv);
          if (!showPoints && !on) return nothing;
          return svg`<circle cx=${p.dpos(q.dv)} cy=${p.vpos(q.v1)} r=${on ? r + 2 : r}
            style="fill:${c};stroke:${token('mark-separator')};stroke-width:${on ? 2 : 1}"></circle>`;
        })}
      </g>`;
    });

    const pois: Poi[] = keys.map((dv) => {
      const k = keyOf(dv);
      const items = [...out].flatMap(([g, pts]) => {
        const q = pts.find((x) => keyOf(x.dv) === k);
        return q && q.row.value !== undefined ? [{label: g, value: this.valueText(q.v, g), color: this.colorOf(g), y: p.vpos(q.v1)}] : [];
      });
      if (this.fill === 'stacked' && items.length > 1) {
        const total = [...out].reduce((s, [, pts]) => s + (pts.find((x) => keyOf(x.dv) === k)?.v ?? 0), 0);
        items.push({label: 'Total', value: this.valueText(total), color: '', y: Infinity});
      }
      const title = this.domainLabel(dv);
      return {
        x: p.dpos(dv), y: Math.min(...items.map((i) => i.y), p.h), title, key: k,
        items: items.map(({label, value, color}) => ({label, value, color})),
        label: `${title}: ${items.map((i) => `${i.label} ${i.value}`).join(', ')}`,
      };
    });

    return {content: svg`<g>${layers}</g>`, pois};
  }
}

/** `<m3-line-chart>`: one line per group over a category or time axis. */
export class M3LineChart extends LineChartBase {}

/** `<m3-area-chart>`: filled line(s) from the baseline; overlapping groups are translucent. */
export class M3AreaChart extends LineChartBase {
  protected override readonly chartType = 'Area chart';
  protected override fill: Fill = 'area';
  protected override includeZero = true;
}

/** `<m3-stacked-area-chart>`: groups stacked to show the total and each part. */
export class M3StackedAreaChart extends LineChartBase {
  protected override readonly chartType = 'Stacked area chart';
  protected override fill: Fill = 'stacked';
  protected override includeZero = true;
}

customElements.define('m3-line-chart', M3LineChart);
customElements.define('m3-area-chart', M3AreaChart);
customElements.define('m3-stacked-area-chart', M3StackedAreaChart);

declare global {
  interface HTMLElementTagNameMap {
    'm3-line-chart': M3LineChart;
    'm3-area-chart': M3AreaChart;
    'm3-stacked-area-chart': M3StackedAreaChart;
  }
}
