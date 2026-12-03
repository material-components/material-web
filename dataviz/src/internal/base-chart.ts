import {LitElement, PropertyValues, TemplateResult, css, html, nothing, svg} from 'lit';
import {property, query, state} from 'lit/decorators.js';
import {classMap} from 'lit/directives/class-map.js';
import {styleMap} from 'lit/directives/style-map.js';

import '@material/web/button/text-button.js';
import '@material/web/chips/chip-set.js';
import '@material/web/chips/filter-chip.js';
import '@material/web/dialog/dialog.js';
import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/menu/menu-item.js';
import '@material/web/menu/menu.js';

import {motion, seriesColor, tk, typescale} from '../tokens/tokens.js';
import {formatAny} from './format.js';
import {ICON_DOWNLOAD, ICON_MORE, ICON_TABLE} from './icons.js';
import type {ChartOptions, DataRow, Poi} from './types.js';

export type HoverMode = 'mark' | 'nearest-x' | 'nearest-y' | 'nearest' | 'none';

export interface DrawResult {
  content: TemplateResult;
  pois: Poi[];
}

let uidCounter = 0;

/**
 * Shared chart shell. Owns: data normalisation, sizing, title, toolbar
 * (table view + CSV export), legend (md-filter-chip), tooltip, keyboard
 * navigation across points of interest, highlight/dim state, loading and
 * empty states, and a screen-reader data table.
 *
 * Subclasses implement `draw(width, height)` and return SVG content plus the
 * list of points of interest (POIs) that hover and arrow keys move through.
 */
export abstract class BaseChart extends LitElement {
  /** Carbon-style tabular data. */
  @property({attribute: false}) data: DataRow[] = [];
  /** Chart options (a simplified subset of carbon's options). */
  @property({attribute: false}) options: ChartOptions = {};

  @state() protected width = 0;
  @state() protected disabledGroups = new Set<string>();
  @state() protected hoveredGroup: string | null = null;
  @state() protected activeIndex = -1;
  @state() private keyboardActive = false;

  @query('.plot') private plotEl!: HTMLElement;
  @query('md-dialog') private dialogEl!: HTMLElement & {show(): void; close(): void};

  /** Human-readable chart type used in the accessible summary. */
  protected abstract readonly chartType: string;
  protected hoverMode: HoverMode = 'mark';
  protected hasLegend = true;
  /** Whether the toolbar shows when `options.toolbar.enabled` is unset. */
  protected toolbarDefault = true;
  protected pois: Poi[] = [];
  private resizeObserver?: ResizeObserver;
  private readonly chartUid = `m3c${uidCounter++}`;

  static override styles = css`
    :host {
      ${motion}
      display: block;
      position: relative;
      color: ${tk('label')};
      ${typescale('label-small')}
    }
    :host([hidden]) { display: none; }
    .header { display: flex; align-items: center; gap: 8px; min-height: 40px; }
    .title { flex: 1; margin: 0; color: ${tk('title')}; ${typescale('title-medium')} }
    .toolbar { display: flex; margin-inline-start: auto; position: relative; }
    md-icon-button { --md-icon-button-icon-color: ${tk('label')}; }
    md-chip-set { margin-block: 8px; }
    .swatch { display: block; width: 12px; height: 12px; box-sizing: border-box;
      border-radius: 2px; border: 2px solid var(--_c); }
    .swatch.on { background: var(--_c); }
    .plot { position: relative; outline: none; border-radius: 4px; }
    .plot:focus-visible { box-shadow: 0 0 0 2px ${tk('focus')}; }
    svg.chart { display: block; overflow: visible; }

    /* chart chrome */
    .axis-line, .zero-line { stroke: ${tk('axis')}; stroke-width: 1; shape-rendering: crispEdges; }
    .grid-line { stroke: ${tk('grid')}; stroke-width: 1; shape-rendering: crispEdges; }
    .tick { fill: ${tk('label')}; ${typescale('label-small')} }
    .axis-title { fill: ${tk('title')}; ${typescale('label-medium')} }
    .threshold { stroke-width: 1.5; stroke-dasharray: 4 4; }
    .threshold-label { ${typescale('label-small')} }
    .ruler { stroke: ${tk('axis')}; stroke-width: 1; stroke-dasharray: 2 2; pointer-events: none; }
    .center-number { fill: ${tk('title')}; ${typescale('display-small')} }
    .center-number.small { ${typescale('headline-small')} }
    .center-label { fill: ${tk('label')}; ${typescale('label-medium')} }
    .focus-marker { fill: none; stroke: ${tk('focus')}; stroke-width: 2; pointer-events: none; }

    /* marks */
    .mark { transition: opacity var(--_update-duration) var(--_update-easing); }
    .dim { opacity: ${tk('dim-opacity')}; }
    .grow { transform-box: fill-box;
      animation: m3-grow var(--_enter-duration) var(--_enter-easing) both; }
    .fade { animation: m3-fade var(--_enter-duration) var(--_enter-easing) both; }
    @keyframes m3-grow { from { transform: scale(var(--_sx, 1), var(--_sy, 0)); } }
    @keyframes m3-fade { from { opacity: 0; } }
    :host([no-animate]) .grow, :host([no-animate]) .fade { animation: none; }
    @media (prefers-reduced-motion: reduce) {
      .grow, .fade, .mark { animation: none !important; transition: none !important; }
    }

    /* tooltip: M3 plain tooltip (inverse surface), extended for multi-series */
    .tooltip { position: absolute; z-index: 2; pointer-events: none; min-width: 64px;
      max-width: 240px; padding: 6px 8px; border-radius: var(--md-sys-shape-corner-extra-small, 4px);
      background: ${tk('tooltip-container')}; color: ${tk('tooltip-text')};
      ${typescale('body-small')} }
    .tooltip .tt-title { ${typescale('label-medium')} margin-bottom: 2px; }
    .tooltip .row { display: flex; align-items: center; gap: 8px; }
    .tooltip .row .dot { width: 8px; height: 8px; border-radius: 2px; flex: none; }
    .tooltip .row .value { margin-inline-start: auto; font-variant-numeric: tabular-nums; padding-inline-start: 12px; }

    /* states */
    .state { display: grid; place-items: center; color: ${tk('label')}; ${typescale('body-medium')} }
    .skeleton { border-radius: var(--md-sys-shape-corner-medium, 12px);
      background: linear-gradient(90deg, ${tk('skeleton')} 25%, ${tk('skeleton-highlight')} 50%, ${tk('skeleton')} 75%);
      background-size: 200% 100%; animation: m3-shimmer 1.5s linear infinite; }
    @keyframes m3-shimmer { to { background-position: -200% 0; } }

    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
      clip: rect(0 0 0 0); white-space: nowrap; }
    table.data { border-collapse: collapse; width: 100%; color: var(--md-sys-color-on-surface, #1d1b20);
      ${typescale('body-medium')} }
    table.data th { text-align: start; ${typescale('title-small')}
      border-bottom: 1px solid ${tk('grid')}; padding: 8px 12px; }
    table.data td { border-bottom: 1px solid ${tk('grid')}; padding: 8px 12px; }
    table.data td.num { text-align: end; font-variant-numeric: tabular-nums; }
  `;

  override connectedCallback() {
    super.connectedCallback();
    this.resizeObserver = new ResizeObserver(([entry]) => {
      const w = Math.floor(entry.contentRect.width);
      if (w !== this.width) this.width = w;
    });
    this.resizeObserver.observe(this);
  }

  override disconnectedCallback() {
    this.resizeObserver?.disconnect();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has('options')) this.toggleAttribute('no-animate', this.options.animations === false);
    if (changed.has('data')) this.activeIndex = -1;
  }

  // ---------- data helpers ----------

  /** Rows with dates parsed and a group filled in. */
  protected get rows(): DataRow[] {
    return this.data.map((d) => ({
      ...d,
      group: d.group ?? 'Dataset',
      date: d.date === undefined || d.date instanceof Date ? d.date : new Date(d.date),
    }));
  }

  /** All groups in first-seen order (including toggled-off ones). */
  protected get groups(): string[] {
    return [...new Set(this.rows.map((d) => d.group as string))];
  }

  protected get visibleGroups(): string[] {
    return this.groups.filter((g) => !this.disabledGroups.has(g));
  }

  protected get visibleRows(): DataRow[] {
    return this.rows.filter((d) => !this.disabledGroups.has(d.group as string));
  }

  /** Token colour for a group; stable across toggling. */
  protected colorOf(group: string): string {
    const custom = this.options.color?.scale?.[group];
    if (custom) return custom;
    const i = this.groups.indexOf(group);
    return seriesColor(i < 0 ? 0 : i);
  }

  protected get plotHeight(): number {
    const h = this.options.height;
    return typeof h === 'number' ? h : h ? parseInt(h, 10) || 320 : 320;
  }

  protected get activePoi(): Poi | undefined {
    return this.pois[this.activeIndex];
  }

  /** Class map for a mark given its group/key: handles hover dimming. */
  protected markClass(group: string, key?: string, extra: Record<string, boolean> = {}) {
    const poi = this.activePoi;
    const hovered = this.hoveredGroup && !this.disabledGroups.has(this.hoveredGroup) ? this.hoveredGroup : null;
    const focusGroup = hovered ?? poi?.group ?? null;
    const dimByGroup = focusGroup !== null && focusGroup !== group;
    const dimByKey = !focusGroup && poi?.key !== undefined && key !== undefined && poi.key !== key;
    return classMap({mark: true, dim: dimByGroup || dimByKey, ...extra});
  }

  protected valueText(v: number, label?: string) {
    return this.options.tooltip?.valueFormatter?.(v, label) ?? formatAny(v);
  }

  // ---------- interaction ----------

  protected activate(i: number) {
    this.keyboardActive = false;
    this.activeIndex = i;
  }

  protected deactivate() {
    this.activeIndex = -1;
  }

  private onPointerMove(e: PointerEvent) {
    if (this.hoverMode === 'mark' || this.hoverMode === 'none' || !this.pois.length) return;
    const svgEl = this.plotEl.querySelector('svg.chart');
    if (!svgEl) return;
    const r = svgEl.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let best = -1;
    let bestD = Infinity;
    this.pois.forEach((p, i) => {
      const d =
        this.hoverMode === 'nearest-x' ? Math.abs(p.x - px)
        : this.hoverMode === 'nearest-y' ? Math.abs(p.y - py)
        : Math.hypot(p.x - px, p.y - py);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (this.hoverMode === 'nearest' && bestD > 32) best = -1;
    if (best !== this.activeIndex) {
      this.keyboardActive = false;
      this.activeIndex = best;
    }
  }

  private onKeyDown(e: KeyboardEvent) {
    const n = this.pois.length;
    if (!n) return;
    let i = this.activeIndex;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': i = i < 0 ? 0 : Math.min(n - 1, i + 1); break;
      case 'ArrowLeft': case 'ArrowUp': i = i < 0 ? 0 : Math.max(0, i - 1); break;
      case 'Home': i = 0; break;
      case 'End': i = n - 1; break;
      case 'Escape': i = -1; break;
      default: return;
    }
    e.preventDefault();
    this.keyboardActive = i >= 0;
    this.activeIndex = i;
  }

  private toggleGroup(group: string, selected: boolean) {
    const next = new Set(this.disabledGroups);
    if (selected) next.delete(group);
    else next.add(group);
    this.disabledGroups = next;
    this.activeIndex = -1;
    // Hovered chip is now on (highlight it) or off (clear the highlight).
    this.hoveredGroup = selected ? group : null;
    this.dispatchEvent(new CustomEvent('legend-toggle', {
      detail: {group, active: selected}, bubbles: true, composed: true,
    }));
  }

  // ---------- toolbar actions ----------

  private get tableColumns(): string[] {
    const cols = new Set<string>();
    for (const r of this.data.slice(0, 200)) Object.keys(r).forEach((k) => cols.add(k));
    const order = ['group', 'key', 'date', 'value'];
    return [...cols].sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }

  /** Download the chart data as CSV. */
  exportCsv() {
    const cols = this.tableColumns;
    const esc = (v: unknown) => {
      const s = v instanceof Date ? v.toISOString() : v === undefined || v === null ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [cols.join(','), ...this.data.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv'}));
    a.download = `${(this.options.title ?? this.chartType).replace(/\s+/g, '-').toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  /** Open the data table dialog. */
  showTable() {
    this.dialogEl?.show();
  }

  // ---------- rendering ----------

  /** Draw the plot. Return SVG content and the POIs for hover/keyboard. */
  protected abstract draw(width: number, height: number): DrawResult;

  protected summary(): string {
    const g = this.visibleGroups.length;
    return this.options.ariaLabel ??
      `${this.options.title ? this.options.title + ', ' : ''}${this.chartType} with ${this.visibleRows.length} data points` +
      (g > 1 ? ` across ${g} groups` : '') +
      '. Use arrow keys to explore values.';
  }

  private renderToolbar() {
    if (!(this.options.toolbar?.enabled ?? this.toolbarDefault)) return nothing;
    return html`<div class="toolbar">
      <md-icon-button aria-label="Show as table" title="Show as table" @click=${this.showTable}>
        <md-icon>${ICON_TABLE}</md-icon>
      </md-icon-button>
      <md-icon-button id="${this.chartUid}-more" aria-label="More options" title="More options"
        @click=${() => { const m = this.renderRoot.querySelector('md-menu') as HTMLElement & {open: boolean}; m.open = !m.open; }}>
        <md-icon>${ICON_MORE}</md-icon>
      </md-icon-button>
      <md-menu anchor="${this.chartUid}-more" positioning="popover">
        <md-menu-item @click=${this.exportCsv}>
          <md-icon slot="start">${ICON_DOWNLOAD}</md-icon>
          <div slot="headline">Download as CSV</div>
        </md-menu-item>
        <md-menu-item @click=${this.showTable}>
          <md-icon slot="start">${ICON_TABLE}</md-icon>
          <div slot="headline">Show as table</div>
        </md-menu-item>
      </md-menu>
    </div>`;
  }

  private renderLegend() {
    if (!this.hasLegend || this.options.legend?.enabled === false || this.groups.length < 2) return nothing;
    return html`<md-chip-set aria-label="Legend: toggle series">
      ${this.groups.map((g) => {
        const on = !this.disabledGroups.has(g);
        const c = styleMap({'--_c': this.colorOf(g)});
        return html`<md-filter-chip label=${g} ?selected=${on} has-selected-icon
          @click=${(e: Event) => {
            // md-filter-chip (2.5) re-dispatches click with selected already toggled; no change event.
            this.toggleGroup(g, (e.currentTarget as HTMLElement & {selected: boolean}).selected);
          }}
          @mouseenter=${() => { if (on) this.hoveredGroup = g; }}
          @mouseleave=${() => { this.hoveredGroup = null; }}
          @focus=${() => { if (on) this.hoveredGroup = g; }}
          @blur=${() => { this.hoveredGroup = null; }}>
          <span slot="icon" class="swatch" style=${c}></span>
          <span slot="selected-icon" class="swatch on" style=${c}></span>
        </md-filter-chip>`;
      })}
    </md-chip-set>`;
  }

  private renderTooltip() {
    const poi = this.activePoi;
    if (!poi || this.options.tooltip?.enabled === false) return nothing;
    const flip = poi.x > this.width * 0.6;
    const style = styleMap({
      left: flip ? 'auto' : `${poi.x + 12}px`,
      right: flip ? `${this.width - poi.x + 12}px` : 'auto',
      top: `${Math.max(0, poi.y - 12)}px`,
    });
    return html`<div class="tooltip" role="presentation" style=${style}>
      ${poi.title ? html`<div class="tt-title">${poi.title}</div>` : nothing}
      ${poi.items.map((it) => html`<div class="row">
        ${it.color ? html`<span class="dot" style=${styleMap({background: it.color})}></span>` : nothing}
        <span>${it.label}</span><span class="value">${it.value}</span>
      </div>`)}
    </div>`;
  }

  private renderTable() {
    const cols = this.tableColumns;
    return html`<table class="data">
      <thead><tr>${cols.map((c) => html`<th scope="col">${c}</th>`)}</tr></thead>
      <tbody>${this.data.map((r) => html`<tr>${cols.map((c) =>
        html`<td class=${typeof r[c] === 'number' ? 'num' : ''}>${formatAny(r[c])}</td>`)}</tr>`)}</tbody>
    </table>`;
  }

  private renderPlot() {
    const h = this.plotHeight;
    if (this.options.data?.loading) {
      return html`<div class="skeleton" style="height:${h}px" aria-busy="true" aria-label="Loading chart"></div>`;
    }
    if (!this.data.length) return html`<div class="state" style="height:${h}px">No data to display</div>`;
    if (!this.visibleRows.length) {
      return html`<div class="state" style="height:${h}px">All series are hidden. Select a legend item to show it.</div>`;
    }
    if (this.width <= 0) return html`<div style="height:${h}px"></div>`;

    const {content, pois} = this.draw(this.width, h);
    this.pois = pois;
    const poi = this.activePoi;
    return html`
      <div class="plot" tabindex=${pois.length ? 0 : -1} role="group"
        aria-roledescription="chart" aria-label=${this.summary()}
        @pointermove=${this.onPointerMove} @pointerleave=${this.deactivate}
        @keydown=${this.onKeyDown} @blur=${() => { if (this.keyboardActive) this.deactivate(); }}>
        <svg class="chart" width=${this.width} height=${h} role="presentation">
          ${content}
          ${poi && this.keyboardActive
            ? svg`<circle class="focus-marker" cx=${poi.x} cy=${poi.y} r="8"></circle>` : nothing}
        </svg>
        ${this.renderTooltip()}
      </div>
      <div class="sr-only" aria-live="polite">${poi && this.keyboardActive ? poi.label : ''}</div>`;
  }

  override render() {
    const top = this.options.legend?.position === 'top';
    const toolbar = this.renderToolbar();
    return html`
      ${this.options.title || toolbar !== nothing ? html`<div class="header">
        ${this.options.title ? html`<h3 class="title">${this.options.title}</h3>` : nothing}
        ${toolbar}
      </div>` : nothing}
      ${top ? this.renderLegend() : nothing}
      ${this.renderPlot()}
      ${top ? nothing : this.renderLegend()}
      <md-dialog aria-label="Chart data">
        <div slot="headline">${this.options.title ?? this.chartType} data</div>
        <div slot="content">${this.renderTable()}</div>
        <div slot="actions"><md-text-button @click=${() => this.dialogEl.close()}>Close</md-text-button></div>
      </md-dialog>`;
  }
}
