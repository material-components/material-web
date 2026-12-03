import {nothing, svg} from 'lit';
import {PieArcDatum, arc, pie} from 'd3-shape';

import {token} from '../tokens/tokens.js';
import {BaseChart, DrawResult} from '../internal/base-chart.js';
import {formatValue} from '../internal/format.js';
import type {ChartOptions, Poi} from '../internal/types.js';

export interface PieOptions extends ChartOptions {
  /** Percentage labels outside each slice (default on). Slices under 3% are unlabeled. */
  pie?: {labels?: {enabled?: boolean}; sort?: boolean};
  donut?: {center?: {label?: string; number?: number; numberFormatter?: (n: number) => string}};
}

const PCT = new Intl.NumberFormat(undefined, {maximumFractionDigits: 1});

interface Slice { group: string; value: number }

/**
 * `<m3-pie-chart>`: part-to-whole for a handful of groups.
 * Data: one row per slice, `{group, value}` (repeated groups are summed).
 */
export class M3PieChart extends BaseChart {
  protected readonly chartType: string = 'Pie chart';
  /** Inner radius as a fraction of the outer radius (0 = pie). */
  protected innerRatio = 0;
  declare options: PieOptions;

  protected get slices(): Slice[] {
    const sums = new Map<string, number>();
    for (const r of this.visibleRows) sums.set(r.group as string, (sums.get(r.group as string) ?? 0) + Number(r.value ?? 0));
    const out = [...sums].map(([group, value]) => ({group, value})).filter((s) => s.value > 0);
    return this.options.pie?.sort === false ? out : out.sort((a, b) => b.value - a.value);
  }

  protected draw(width: number, height: number): DrawResult {
    const labels = this.options.pie?.labels?.enabled !== false;
    const r = Math.max(20, Math.min(width, height) / 2 - (labels ? 32 : 8));
    const cx = width / 2, cy = height / 2;
    const slices = this.slices;
    const total = slices.reduce((s, d) => s + d.value, 0);
    const arcs = pie<Slice>().value((d) => d.value).sort(null).padAngle(slices.length > 1 ? 0.01 : 0)(slices);
    const inner = r * this.innerRatio;
    const shape = arc<PieArcDatum<Slice>>().innerRadius(inner).cornerRadius(this.innerRatio ? 2 : 0);
    const labelArc = arc<PieArcDatum<Slice>>().innerRadius(r + 16).outerRadius(r + 16);

    const pois: Poi[] = [];
    const marks = arcs.map((a, i) => {
      const g = a.data.group;
      const active = i === this.activeIndex;
      const pct = total ? a.data.value / total : 0;
      const pctText = `${PCT.format(pct * 100)}%`;
      const [mx, my] = shape.centroid({...a, outerRadius: r} as never) as unknown as [number, number];
      pois.push({
        x: cx + mx, y: cy + my, title: g, group: g,
        items: [{label: this.valueText(a.data.value, g), value: pctText, color: this.colorOf(g)}],
        label: `${g}: ${this.valueText(a.data.value, g)}, ${pctText}`,
      });
      const d = shape.outerRadius(active ? r + 6 : r)(a) ?? '';
      const [lx, ly] = labelArc.centroid(a);
      const label = labels && pct >= 0.03
        ? svg`<text class="tick" x=${lx} y=${ly} dy="0.32em" text-anchor=${lx < -4 ? 'end' : lx > 4 ? 'start' : 'middle'}>${pctText}</text>`
        : nothing;
      return svg`<g class=${this.markClass(g)}>
        <path d=${d} style="fill:${this.colorOf(g)};stroke:${token('mark-separator')};stroke-width:1"
          @pointerenter=${() => this.activate(i)}></path>${label}</g>`;
    });

    return {
      content: svg`<g class="fade" transform="translate(${cx},${cy})">${marks}${this.renderCenter(inner, total)}</g>`,
      pois,
    };
  }

  protected renderCenter(_inner: number, _total: number): unknown {
    return nothing;
  }
}

/**
 * `<m3-donut-chart>`: pie with a centre total. Set
 * `options.donut.center.label` / `.number` to override the centre content.
 */
export class M3DonutChart extends M3PieChart {
  protected override readonly chartType = 'Donut chart';
  protected override innerRatio = 0.62;

  protected override renderCenter(inner: number, total: number) {
    const c = this.options.donut?.center ?? {};
    const n = c.number ?? total;
    const text = c.numberFormatter?.(n) ?? formatValue(n);
    const big = inner > 70;
    return svg`<g aria-hidden="true">
      <text class=${big ? 'center-number' : 'center-number small'} text-anchor="middle" y=${big ? 4 : 2}>${text}</text>
      <text class="center-label" text-anchor="middle" y=${big ? 28 : 20}>${c.label ?? 'Total'}</text>
    </g>`;
  }
}

customElements.define('m3-pie-chart', M3PieChart);
customElements.define('m3-donut-chart', M3DonutChart);

declare global {
  interface HTMLElementTagNameMap {
    'm3-pie-chart': M3PieChart;
    'm3-donut-chart': M3DonutChart;
  }
}
