import {TemplateResult, svg} from 'lit';
import {extent} from 'd3-array';
import {scaleSqrt} from 'd3-scale';

import {token} from '../tokens/tokens.js';
import {CartesianChart, Plot} from '../internal/cartesian-chart.js';
import type {AxisOptions, ChartOptions, DataRow, Poi} from '../internal/types.js';

export interface ScatterOptions extends ChartOptions {
  points?: {radius?: number};
  /** Bubble only: field for radius and pixel range. */
  bubble?: {radiusMapsTo?: string; radiusRange?: [number, number]};
}

/**
 * `<m3-scatter-chart>`: points on two continuous axes (linear or time).
 * Defaults: `date` on the bottom (time), `value` on the left.
 */
export class M3ScatterChart extends CartesianChart {
  protected readonly chartType: string = 'Scatter chart';
  protected override hoverMode = 'nearest' as const;
  protected override includeZero = false;
  protected override showDomainGrid = true;
  protected isBubble = false;
  declare options: ScatterOptions;

  protected defaultAxes(): {left: AxisOptions; bottom: AxisOptions} {
    return {bottom: {mapsTo: 'date', scaleType: 'time'}, left: {mapsTo: 'value', scaleType: 'linear'}};
  }

  /** Pad numeric extents so marks near the edge aren't clipped. */
  private pad([a, b]: [number, number]): [number, number] {
    const d = (b - a || 1) * (this.isBubble ? 0.1 : 0.04);
    return [a - d, b + d];
  }
  protected override valueExtent(rows: DataRow[], p: {valueOf(r: DataRow): number}) {
    return this.pad(super.valueExtent(rows, p));
  }
  protected override domainExtent(rows: DataRow[], domainOf: (r: DataRow) => unknown) {
    return this.pad(super.domainExtent(rows, domainOf));
  }

  protected radiusOf(_p: Plot): (r: DataRow) => number {
    const r = this.options.points?.radius ?? 4;
    return () => r;
  }

  protected drawSeries(p: Plot): {content: TemplateResult; pois: Poi[]} {
    const radius = this.radiusOf(p);
    const rows = [...this.visibleRows];
    // Big bubbles first so small ones stay visible and hoverable.
    if (this.isBubble) rows.sort((a, b) => radius(b) - radius(a));
    const xConf = this.axes.bottom, yConf = this.axes.left;
    const pois: Poi[] = [];
    const marks = rows.map((row) => {
      const g = row.group as string;
      const dv = p.domainOf(row);
      const cx = p.dpos(dv), cy = p.vpos(p.valueOf(row));
      const r = radius(row);
      const c = this.colorOf(g);
      const items = [
        {label: xConf.title ?? xConf.mapsTo ?? 'x', value: this.tickText(dv, {}), color: ''},
        {label: yConf.title ?? yConf.mapsTo ?? 'y', value: this.valueText(p.valueOf(row), g), color: ''},
      ];
      const rf = this.options.bubble?.radiusMapsTo ?? 'radius';
      if (this.isBubble) items.push({label: rf, value: this.valueText(Number(row[rf])), color: ''});
      const active = pois.length === this.activeIndex;
      pois.push({
        x: cx, y: cy, title: g, items, group: g,
        label: `${g}: ${items.map((i) => `${i.label} ${i.value}`).join(', ')}`,
      });
      const style = this.isBubble
        ? `fill:${c};fill-opacity:${token('bubble-opacity')};stroke:${c};stroke-width:${active ? 2.5 : 1.5}`
        : `fill:${c};stroke:${token('mark-separator')};stroke-width:1`;
      return svg`<circle class=${this.markClass(g, undefined, {fade: true})} cx=${cx} cy=${cy}
        r=${active && !this.isBubble ? r + 2 : r} style=${style}></circle>`;
    });
    return {content: svg`<g>${marks}</g>`, pois};
  }
}

/**
 * `<m3-bubble-chart>`: scatter with a third value encoded as area.
 * Set `options.bubble.radiusMapsTo` (default `radius`).
 */
export class M3BubbleChart extends M3ScatterChart {
  protected override readonly chartType = 'Bubble chart';
  protected override isBubble = true;

  protected override defaultAxes(): {left: AxisOptions; bottom: AxisOptions} {
    return {bottom: {mapsTo: 'x', scaleType: 'linear'}, left: {mapsTo: 'value', scaleType: 'linear'}};
  }

  protected override radiusOf(p: Plot) {
    const f = this.options.bubble?.radiusMapsTo ?? 'radius';
    const [a = 0, b = 1] = extent(this.rows, (r) => Number(r[f]));
    const max = Math.max(8, Math.min(32, Math.min(p.w, p.h) / 10));
    const s = scaleSqrt().domain([Math.min(0, a), b || 1]).range(this.options.bubble?.radiusRange ?? [3, max]);
    return (r: DataRow) => Math.max(2, s(Number(r[f]) || 0));
  }
}

customElements.define('m3-scatter-chart', M3ScatterChart);
customElements.define('m3-bubble-chart', M3BubbleChart);

declare global {
  interface HTMLElementTagNameMap {
    'm3-scatter-chart': M3ScatterChart;
    'm3-bubble-chart': M3BubbleChart;
  }
}
