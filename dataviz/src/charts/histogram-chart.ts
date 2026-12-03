import {TemplateResult, svg} from 'lit';
import {Bin, bin, extent} from 'd3-array';
import {scaleLinear} from 'd3-scale';

import {CartesianChart, Plot} from '../internal/cartesian-chart.js';
import {formatValue} from '../internal/format.js';
import type {AxisOptions, ChartOptions, DataRow, Poi} from '../internal/types.js';
import {barPath} from './bar-chart.js';

export interface HistogramOptions extends ChartOptions {
  /** Approximate number of bins (default 10); edges snap to round numbers. */
  bins?: {count?: number};
}

/**
 * `<m3-histogram-chart>`: distribution of a numeric field, binned on the
 * bottom axis. Multiple groups stack within each bin.
 * Data: raw observations, e.g. `{group: 'Team A', value: 31}`.
 */
export class M3HistogramChart extends CartesianChart {
  protected readonly chartType = 'Histogram';
  declare options: HistogramOptions;

  protected defaultAxes(): {left: AxisOptions; bottom: AxisOptions} {
    return {bottom: {mapsTo: 'value', scaleType: 'linear'}, left: {scaleType: 'linear', title: 'Count'}};
  }

  /** Nice extent and thresholds from all rows, so bins don't move on toggle. */
  private get thresholds(): number[] {
    const f = this.axes.bottom.mapsTo ?? 'value';
    const [a = 0, b = 1] = extent(this.rows, (r) => Number(r[f]));
    const s = scaleLinear().domain([a, b === a ? a + 1 : b]).nice(this.options.bins?.count ?? 10);
    return s.ticks(this.options.bins?.count ?? 10);
  }

  private binsByGroup(rows: DataRow[]): Map<string, Bin<DataRow, number>[]> {
    const f = this.axes.bottom.mapsTo ?? 'value';
    const t = this.thresholds;
    const gen = bin<DataRow, number>().value((r) => Number(r[f])).domain([t[0], t[t.length - 1]]).thresholds(t.slice(1, -1));
    return new Map(this.visibleGroups.map((g) => [g, gen(rows.filter((r) => r.group === g))]));
  }

  protected override domainExtent(): [number, number] {
    const t = this.thresholds;
    return [t[0], t[t.length - 1]];
  }

  protected override valueExtent(rows: DataRow[]): [number, number] {
    const byGroup = [...this.binsByGroup(rows).values()];
    if (!byGroup.length) return [0, 1];
    const totals = byGroup[0].map((_, i) => byGroup.reduce((s, bins) => s + bins[i].length, 0));
    return [0, Math.max(1, ...totals)];
  }

  protected override tickText(v: unknown, conf: AxisOptions): string {
    // The count axis (no mapsTo) only labels whole numbers.
    const isCount = conf.mapsTo === undefined && conf.scaleType === 'linear';
    return isCount && typeof v === 'number' && !Number.isInteger(v) ? '' : super.tickText(v, conf);
  }

  protected drawSeries(p: Plot): {content: TemplateResult; pois: Poi[]} {
    const byGroup = this.binsByGroup(this.visibleRows);
    const x = p.x as ReturnType<typeof scaleLinear<number, number>>;
    const groups = [...byGroup.keys()];
    const nBins = byGroup.get(groups[0])?.length ?? 0;
    const pois: Poi[] = [];
    const marks: TemplateResult[] = [];
    for (let i = 0; i < nBins; i++) {
      let acc = 0;
      const topGroup = [...groups].reverse().find((g) => byGroup.get(g)![i].length > 0);
      for (const g of groups) {
        const b = byGroup.get(g)![i];
        const n = b.length;
        if (!n) continue;
        const x0 = x(b.x0!) + 0.5, x1 = x(b.x1!) - 0.5;
        const y1 = p.vpos(acc + n), y0 = p.vpos(acc);
        acc += n;
        const range = `${formatValue(b.x0)} – ${formatValue(b.x1)}`;
        const idx = pois.length;
        pois.push({
          x: (x0 + x1) / 2, y: y1, title: range, group: groups.length > 1 ? g : undefined,
          items: [{label: g, value: `${n}`, color: this.colorOf(g)}],
          label: `${range}, ${g}: ${n}`,
        });
        marks.push(svg`<path class=${this.markClass(g, undefined, {grow: true})}
          d=${barPath(x0, y1, x1 - x0, y0 - y1, g === topGroup ? 'top' : 'none', 2)}
          style="fill:${this.colorOf(g)};--_sy:0;transform-origin:bottom"
          @pointerenter=${() => this.activate(idx)}></path>`);
      }
    }
    return {content: svg`<g>${marks}</g>`, pois};
  }
}

customElements.define('m3-histogram-chart', M3HistogramChart);

declare global {
  interface HTMLElementTagNameMap {
    'm3-histogram-chart': M3HistogramChart;
  }
}
