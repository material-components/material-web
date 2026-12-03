import {nothing, svg} from 'lit';
import {arc} from 'd3-shape';

import {token} from '../tokens/tokens.js';
import {BaseChart, DrawResult} from '../internal/base-chart.js';
import {formatValue} from '../internal/format.js';
import type {ChartOptions} from '../internal/types.js';

export type GaugeStatus = 'good' | 'warn' | 'bad';

export interface GaugeOptions extends ChartOptions {
  gauge?: {
    /** `semi` (default) or `full` ring. */
    type?: 'semi' | 'full';
    /** Colours the indicator and delta with a status token. */
    status?: GaugeStatus;
    /** Maximum value (default 100, shown as a percentage). */
    max?: number;
    showPercentageSymbol?: boolean;
    /** Ring thickness in px (default 16). */
    arcWidth?: number;
    /** Caption under the value. */
    label?: string;
    numberFormatter?: (n: number) => string;
  };
}

const STATUS_LABEL: Record<GaugeStatus, string> = {good: 'Good', warn: 'Warning', bad: 'Critical'};

/**
 * `<m3-gauge-chart>`: a single value against a range. Data follows carbon:
 * `[{group: 'value', value: 42}, {group: 'delta', value: -13.2}]`.
 * The track and indicator mirror md-circular-progress tokens.
 */
export class M3GaugeChart extends BaseChart {
  protected readonly chartType = 'Gauge';
  protected override hoverMode = 'none' as const;
  protected override hasLegend = false;
  protected override toolbarDefault = false;
  declare options: GaugeOptions;

  private get value() { return Number(this.data.find((d) => d.group === 'value')?.value ?? 0); }
  private get delta() {
    const d = this.data.find((r) => r.group === 'delta');
    return d ? Number(d.value) : undefined;
  }
  private get max() { return this.options.gauge?.max ?? 100; }
  private get pct() { return this.options.gauge?.showPercentageSymbol ?? this.max === 100; }

  private fmt(n: number) {
    return this.options.gauge?.numberFormatter?.(n) ?? `${formatValue(n)}${this.pct ? '%' : ''}`;
  }

  protected override get plotHeight() {
    const h = this.options.height;
    if (h !== undefined) return super.plotHeight;
    return this.options.gauge?.type === 'full' ? 240 : 180;
  }

  protected override summary() {
    const s = this.options.gauge?.status;
    const d = this.delta;
    return this.options.ariaLabel ??
      `${this.options.title ?? 'Gauge'}: ${this.fmt(this.value)} of ${this.fmt(this.max)}` +
      (d !== undefined ? `, change ${d > 0 ? '+' : ''}${this.fmt(d)}` : '') +
      (s ? `, status ${STATUS_LABEL[s]}` : '');
  }

  protected draw(width: number, height: number): DrawResult {
    const full = this.options.gauge?.type === 'full';
    const thick = this.options.gauge?.arcWidth ?? 16;
    const r = full ? Math.min(width, height) / 2 - 4 : Math.min(width / 2 - 4, height - 8);
    const cx = width / 2, cy = full ? height / 2 : r + 4;
    const [a0, a1] = full ? [0, 2 * Math.PI] : [-Math.PI / 2, Math.PI / 2];
    const t = Math.max(0, Math.min(1, this.value / this.max));
    const status = this.options.gauge?.status;
    const color = status ? token(`status-${status}`) : token('gauge-indicator');
    const ring = arc().innerRadius(r - thick).outerRadius(r).cornerRadius(thick / 2);
    const track = ring({startAngle: a0, endAngle: a1, innerRadius: 0, outerRadius: 0}) ?? '';
    const value = t > 0 ? ring({startAngle: a0, endAngle: a0 + (a1 - a0) * t, innerRadius: 0, outerRadius: 0}) ?? '' : '';
    const d = this.delta;
    const big = r - thick > 70;
    const numY = full ? (d !== undefined ? -4 : 8) : -(r - thick) * 0.25;
    return {
      pois: [],
      content: svg`<g transform="translate(${cx},${cy})" aria-hidden="true">
        <path d=${track} style="fill:${token('track')}"></path>
        <path class="fade" d=${value} style="fill:${color}"></path>
        <text class=${big ? 'center-number' : 'center-number small'} text-anchor="middle" y=${numY}>${this.fmt(this.value)}</text>
        ${d !== undefined
          ? svg`<text class="center-label" text-anchor="middle" y=${numY + (big ? 26 : 20)}>
              <tspan style="fill:${status ? color : token('label')}">${d > 0 ? '▲' : d < 0 ? '▼' : '–'}</tspan>
              ${d > 0 ? '+' : ''}${this.fmt(d)}</text>`
          : nothing}
        ${this.options.gauge?.label
          ? svg`<text class="tick" text-anchor="middle" y=${full ? numY + (d !== undefined ? 46 : 26) : 16}>${this.options.gauge.label}</text>`
          : nothing}
      </g>`,
    };
  }
}

customElements.define('m3-gauge-chart', M3GaugeChart);

declare global {
  interface HTMLElementTagNameMap {
    'm3-gauge-chart': M3GaugeChart;
  }
}
