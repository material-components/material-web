import {TemplateResult, nothing, svg} from 'lit';
import {extent} from 'd3-array';
import {ScaleBand, ScaleLinear, ScalePoint, ScaleTime, scaleBand, scaleLinear, scalePoint, scaleTime} from 'd3-scale';

import {token} from '../tokens/tokens.js';
import {BaseChart, DrawResult} from './base-chart.js';
import {formatDate, formatTick, textWidth} from './format.js';
import type {AxisOptions, DataRow, Poi} from './types.js';

export type AnyScale =
  | ScaleBand<string>
  | ScalePoint<string>
  | ScaleLinear<number, number>
  | ScaleTime<number, number>;

export type AxisPosition = 'left' | 'bottom';

export interface Plot {
  /** Inner plot size. */
  w: number;
  h: number;
  x: AnyScale;
  y: AnyScale;
  orientation: 'vertical' | 'horizontal';
  /** Axis carrying categories/dates (or the x axis for two numeric axes). */
  domainAxis: AxisPosition;
  domainScale: AnyScale;
  valueScale: ScaleLinear<number, number>;
  /** Pixel position of a domain value along the domain axis (band centre). */
  dpos(v: unknown): number;
  /** Pixel position of a value along the value axis. */
  vpos(v: number): number;
  /** Band width for band scales (0 otherwise). */
  band: number;
  domainOf(row: DataRow): unknown;
  valueOf(row: DataRow): number;
}

export const isBand = (s: AnyScale): s is ScaleBand<string> => 'paddingInner' in s;
export const isPoint = (s: AnyScale): s is ScalePoint<string> => 'padding' in s && !('paddingInner' in s);

/** Domain value -> stable string key (dates by timestamp). */
export const keyOf = (v: unknown) => (v instanceof Date ? String(v.getTime()) : String(v));

/**
 * Two-axis charts: bar, line, area, histogram, scatter, bubble.
 * Builds scales from carbon-style `axes` options, draws grid, axes,
 * zero line and thresholds, then delegates marks to `drawSeries`.
 */
export abstract class CartesianChart extends BaseChart {
  /** Default axes when the user passes none. */
  protected abstract defaultAxes(): {left: AxisOptions; bottom: AxisOptions};
  /** Draw marks inside the plot area. POIs are in plot coordinates. */
  protected abstract drawSeries(p: Plot): {content: TemplateResult; pois: Poi[]};

  /** Line/area use point scales so the series spans the full width. */
  protected usePointScale = false;
  protected bandPadding = 0.3;
  /** Whether the value axis includes zero by default. */
  protected includeZero = true;

  protected get axes(): {left: AxisOptions; bottom: AxisOptions} {
    const d = this.defaultAxes();
    return {
      left: {...d.left, ...this.options.axes?.left},
      bottom: {...d.bottom, ...this.options.axes?.bottom},
    };
  }

  protected get orientation(): 'vertical' | 'horizontal' {
    const {left, bottom} = this.axes;
    return left.scaleType !== 'linear' && bottom.scaleType === 'linear' ? 'horizontal' : 'vertical';
  }

  /** Read an axis field from a row (falls back to carbon defaults). */
  protected field(row: DataRow, conf: AxisOptions): unknown {
    const k = conf.mapsTo ?? (conf.scaleType === 'time' ? 'date' : conf.scaleType === 'labels' ? 'key' : 'value');
    return row[k];
  }

  /** Extent of the value axis. Stacked charts override this. */
  protected valueExtent(rows: DataRow[], p: {valueOf(r: DataRow): number}): [number, number] {
    const [a = 0, b = 0] = extent(rows, (r) => p.valueOf(r));
    return [a, b];
  }

  /** Extent of a numeric domain axis (scatter x, histogram). */
  protected domainExtent(rows: DataRow[], domainOf: (r: DataRow) => unknown): [number, number] {
    const [a = 0, b = 1] = extent(rows, (r) => Number(domainOf(r)));
    return [a, b];
  }

  /** Ordered categories for a labels axis (all groups, so positions are stable). */
  protected categories(domainOf: (r: DataRow) => unknown): string[] {
    return [...new Set(this.rows.map((r) => String(domainOf(r))))];
  }

  protected draw(width: number, height: number): DrawResult {
    const {left, bottom} = this.axes;
    const orientation = this.orientation;
    const domainAxis: AxisPosition = orientation === 'horizontal' ? 'left' : 'bottom';
    const dConf = domainAxis === 'left' ? left : bottom;
    const vConf = domainAxis === 'left' ? bottom : left;
    const domainOf = (r: DataRow) => this.field(r, dConf);
    const valueOf = (r: DataRow) => Number(this.field(r, vConf) ?? 0);
    const rows = this.visibleRows;

    // ----- value domain -----
    let [vmin, vmax] = vConf.domain ?? this.valueExtent(rows, {valueOf});
    if (!vConf.domain && (vConf.includeZero ?? this.includeZero)) {
      vmin = Math.min(0, vmin);
      vmax = Math.max(0, vmax);
    }
    for (const t of this.options.thresholds ?? []) {
      vmin = Math.min(vmin, t.value);
      vmax = Math.max(vmax, t.value);
    }
    if (vmin === vmax) vmax = vmin + 1;
    const valueScale = scaleLinear().domain([vmin, vmax]);

    // ----- margins from label sizes -----
    const leftConf = left;
    const leftTicks = leftConf.scaleType === 'labels'
      ? this.categories(domainOf)
      : (domainAxis === 'left' ? [] : valueScale.ticks(5).map((v) => this.tickText(v, leftConf)));
    const maxLeft = Math.max(16, ...leftTicks.map((s) => textWidth(String(s))));
    const ml = Math.min(width * 0.35, maxLeft + 12) + (left.title ? 22 : 0);
    const mb = 24 + (bottom.title ? 22 : 0);
    const mt = 12;
    const mr = bottom.scaleType === 'labels' ? 8 : 24;
    const w = Math.max(10, width - ml - mr);
    const h = Math.max(10, height - mt - mb);

    // ----- scales -----
    const dRange: [number, number] = domainAxis === 'bottom' ? [0, w] : [0, h];
    let domainScale: AnyScale;
    if (dConf.scaleType === 'labels') {
      domainScale = this.usePointScale
        ? scalePoint<string>().domain(this.categories(domainOf)).range(dRange).padding(0.5)
        : scaleBand<string>().domain(this.categories(domainOf)).range(dRange)
            .paddingInner(this.bandPadding).paddingOuter(this.bandPadding / 2);
    } else if (dConf.scaleType === 'time') {
      const [a, b] = extent(rows, (r) => domainOf(r) as Date);
      domainScale = scaleTime().domain([a ?? new Date(), b ?? new Date()]).range(dRange);
    } else {
      const [a, b] = dConf.domain ?? this.domainExtent(rows, domainOf);
      domainScale = scaleLinear().domain([a, b === a ? a + 1 : b]).range(dRange);
      if (!dConf.domain) (domainScale as ScaleLinear<number, number>).nice(this.tickCount('bottom', w, dConf));
    }
    valueScale.range(domainAxis === 'bottom' ? [h, 0] : [0, w]);
    // Round the domain with the same tick count the axis uses, so the end ticks get labels.
    if (!vConf.domain) valueScale.nice(this.tickCount(domainAxis === 'bottom' ? 'left' : 'bottom', domainAxis === 'bottom' ? h : w, vConf));

    const band = isBand(domainScale) ? domainScale.bandwidth() : 0;
    const dpos = (v: unknown) => {
      if (isBand(domainScale)) return (domainScale(String(v)) ?? 0) + band / 2;
      if (isPoint(domainScale)) return domainScale(String(v)) ?? 0;
      return (domainScale as ScaleLinear<number, number>)(v as number);
    };
    const p: Plot = {
      w, h, orientation, domainAxis, domainScale, valueScale, band, dpos,
      vpos: (v) => valueScale(v),
      x: domainAxis === 'bottom' ? domainScale : valueScale,
      y: domainAxis === 'bottom' ? valueScale : domainScale,
      domainOf, valueOf,
    };

    const series = this.drawSeries(p);
    const pois = series.pois.map((q) => ({...q, x: q.x + ml, y: q.y + mt}));
    const a = this.activePoi;
    const ruler = a?.key !== undefined && this.hoverMode === 'nearest-x'
      ? svg`<line class="ruler" x1=${a.x - ml} x2=${a.x - ml} y1="0" y2=${h}></line>` : nothing;
    const content = svg`<g transform="translate(${ml},${mt})">
      ${this.renderGrid(p)}
      ${ruler}
      ${this.renderAxis('bottom', p, bottom)}
      ${this.renderAxis('left', p, left)}
      ${series.content}
      ${this.renderZeroLine(p)}
      ${this.renderThresholds(p)}
      ${this.renderAxisTitles(p, ml, left, bottom)}
    </g>`;
    return {content, pois};
  }

  // ----- chrome -----

  protected tickText(v: unknown, conf: AxisOptions): string {
    if (conf.ticks?.formatter) return conf.ticks.formatter(v);
    if (v instanceof Date) return formatDate(v);
    if (typeof v === 'number') return formatTick(v);
    return String(v);
  }

  /** Tick values + labels for one axis, thinned so labels don't collide. */
  protected ticksFor(pos: AxisPosition, p: Plot, conf: AxisOptions): Array<{v: unknown; at: number; text: string}> {
    const scale = pos === 'bottom' ? p.x : p.y;
    const len = pos === 'bottom' ? p.w : p.h;
    if (isBand(scale) || isPoint(scale)) {
      const dom = scale.domain();
      const at = (d: string) => (scale(d) ?? 0) + (isBand(scale) ? scale.bandwidth() / 2 : 0);
      const unit = pos === 'bottom' ? Math.max(...dom.map((d) => textWidth(this.tickText(d, conf)))) + 8 : 16;
      const step = Math.max(1, Math.ceil((dom.length * unit) / len));
      return dom.filter((_, i) => i % step === 0).map((d) => ({v: d, at: at(d), text: this.tickText(d, conf)}));
    }
    const count = this.tickCount(pos, len, conf);
    const s = scale as ScaleLinear<number, number>;
    return s.ticks(count).map((v) => ({v, at: s(v), text: this.tickText(v, conf)}));
  }

  /** Target tick count for a continuous axis of the given length. */
  protected tickCount(pos: AxisPosition, len: number, conf: AxisOptions): number {
    return Math.max(2, Math.floor(len / (pos === 'bottom' ? (conf.scaleType === 'time' ? 110 : 70) : 48)));
  }

  protected showValueGrid = true;
  protected showDomainGrid = false;

  protected renderGrid(p: Plot) {
    if (this.options.grid?.enabled === false) return nothing;
    const lines: TemplateResult[] = [];
    const add = (pos: AxisPosition) => {
      const conf = pos === 'bottom' ? this.axes.bottom : this.axes.left;
      for (const t of this.ticksFor(pos, p, conf)) {
        lines.push(pos === 'left'
          ? svg`<line class="grid-line" x1="0" x2=${p.w} y1=${t.at} y2=${t.at}></line>`
          : svg`<line class="grid-line" y1="0" y2=${p.h} x1=${t.at} x2=${t.at}></line>`);
      }
    };
    const valuePos: AxisPosition = p.domainAxis === 'bottom' ? 'left' : 'bottom';
    if (this.showValueGrid) add(valuePos);
    if (this.showDomainGrid) add(p.domainAxis);
    return svg`<g aria-hidden="true">${lines}</g>`;
  }

  protected renderAxis(pos: AxisPosition, p: Plot, conf: AxisOptions) {
    const ticks = this.ticksFor(pos, p, conf);
    const isDomain = pos === p.domainAxis;
    if (pos === 'bottom') {
      return svg`<g aria-hidden="true">
        ${isDomain ? svg`<line class="axis-line" x1="0" x2=${p.w} y1=${p.h} y2=${p.h}></line>` : nothing}
        ${ticks.map((t) => svg`<text class="tick" x=${t.at} y=${p.h + 16} text-anchor="middle">${t.text}</text>`)}
      </g>`;
    }
    return svg`<g aria-hidden="true">
      ${isDomain ? svg`<line class="axis-line" x1="0" x2="0" y1="0" y2=${p.h}></line>` : nothing}
      ${ticks.map((t) => svg`<text class="tick" x="-8" y=${t.at} dy="0.32em" text-anchor="end">${t.text}</text>`)}
    </g>`;
  }

  protected renderZeroLine(p: Plot) {
    const [a, b] = p.valueScale.domain();
    if (!(a < 0 && b > 0)) return nothing;
    const z = p.vpos(0);
    return p.domainAxis === 'bottom'
      ? svg`<line class="zero-line" x1="0" x2=${p.w} y1=${z} y2=${z}></line>`
      : svg`<line class="zero-line" y1="0" y2=${p.h} x1=${z} x2=${z}></line>`;
  }

  protected renderThresholds(p: Plot) {
    return (this.options.thresholds ?? []).map((t) => {
      const c = t.color ?? token('threshold');
      const at = p.vpos(t.value);
      const line = p.domainAxis === 'bottom'
        ? svg`<line class="threshold" style="stroke:${c}" x1="0" x2=${p.w} y1=${at} y2=${at}></line>`
        : svg`<line class="threshold" style="stroke:${c}" y1="0" y2=${p.h} x1=${at} x2=${at}></line>`;
      const label = t.label
        ? (p.domainAxis === 'bottom'
            ? svg`<text class="threshold-label" style="fill:${c}" x=${p.w} y=${at - 4} text-anchor="end">${t.label}</text>`
            : svg`<text class="threshold-label" style="fill:${c}" x=${at + 4} y="10">${t.label}</text>`)
        : nothing;
      return svg`<g role="note" aria-label=${`Threshold ${t.label ?? ''} at ${t.value}`}>${line}${label}</g>`;
    });
  }

  protected renderAxisTitles(p: Plot, ml: number, left: AxisOptions, bottom: AxisOptions) {
    return svg`
      ${bottom.title ? svg`<text class="axis-title" x=${p.w / 2} y=${p.h + 40} text-anchor="middle">${bottom.title}</text>` : nothing}
      ${left.title ? svg`<text class="axis-title" transform="rotate(-90)" x=${-p.h / 2} y=${-ml + 14} text-anchor="middle">${left.title}</text>` : nothing}`;
  }

  /** Tooltip title text for a domain value. */
  protected domainLabel(v: unknown): string {
    return v instanceof Date ? formatDate(v) : String(v);
  }
}
