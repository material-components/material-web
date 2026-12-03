import {html} from 'lit';
import type {Meta, StoryObj} from '@storybook/web-components-vite';
import {Blend, Hct, argbFromHex, hexFromArgb, themeFromSourceColor} from '@material/material-color-utilities';
import '../index.js';
import {CHART_TOKENS, SERIES_DEFAULTS, seriesColor, token} from '../tokens/tokens.js';
import {EXTENDED_COLORS, SERIES_ORDER} from '../tokens/extended-colors.js';
import {byRegion, shares, timeSeries} from './data.js';
import {closestPairs} from '../../scripts/color-check.mjs';

const meta: Meta = {
  title: 'Foundations',
  parameters: {
    docs: {
      description: {
        component: `How the chart components use M3 colour. Everything is baseline light; there is no dark mode.
Every colour is a token reference, never a hard-coded value, so the charts re-theme with the M3 system.`,
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const card = 'display:flex;flex-direction:column;gap:4px;width:150px;font:12px/16px Roboto,sans-serif;color:#49454f';
const chip = (c: string, h = 56) => `height:${h}px;border-radius:12px;background:${c}`;

/** Resolve a CSS colour expression to a hex value in the browser. */
function resolve(expr: string): string {
  const el = document.createElement('div');
  el.style.color = expr;
  document.body.appendChild(el);
  const rgb = getComputedStyle(el).color;
  el.remove();
  const m = rgb.match(/\d+/g) ?? ['0', '0', '0'];
  return '#' + m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
}

export const ColourPalette: Story = {
  name: 'Colour palette',
  parameters: {
    docs: {
      description: {
        story: `**Categorical series**, in assignment order. Series 1 is \`md.sys.color.primary\` and series 8 is
\`md.sys.color.tertiary\`. Series 2–7 are **extended colours** generated with Material Color Utilities:
each source hue is harmonized toward the primary, then taken at an HCT tone that keeps at least
3:1 contrast against \`surface\` (WCAG 1.4.11).

The order is validated at build time (\`npm run palette\`): adjacent series stay at least ΔE 8 apart under
deuteranopia and protanopia simulation. Orange was excluded because, once harmonized, it lands next to
\`md.sys.color.error\`, which is reserved for thresholds and critical status.

\`md.sys.color.secondary\` is not used for data: in the baseline it is a low-chroma purple too close to the
primary.`,
      },
    },
  },
  render: () => html`
    <div style="display:flex;flex-wrap:wrap;gap:16px">
      ${SERIES_ORDER.map((name, i) => html`<div style=${card}>
        <div style=${chip(seriesColor(i))}></div>
        <strong style="color:#1d1b20">${i + 1}. ${name}</strong>
        <code>--m3-chart-series-${i + 1}</code>
        <code>${name === 'primary' || name === 'tertiary' ? `md.sys.color.${name}` : `--m3-ext-${name}`}</code>
        <span>${resolve(SERIES_DEFAULTS[i])}</span>
      </div>`)}
    </div>
    <h3 style="font:500 16px Roboto,sans-serif;margin:32px 0 12px">Extended colour roles</h3>
    <div style="display:flex;flex-wrap:wrap;gap:16px">
      ${Object.entries(EXTENDED_COLORS).map(([n, r]) => html`<div style=${card}>
        <div style="display:grid;grid-template-columns:1fr 1fr;border-radius:12px;overflow:hidden">
          <div style="background:${r.color};color:${r.onColor};padding:8px">${n}</div>
          <div style="background:${r.container};color:${r.onContainer};padding:8px">container</div>
        </div>
        <code>--m3-ext-${n}</code><span>${r.color} / ${r.container}</span>
      </div>`)}
    </div>`,
};

export const Tokens: Story = {
  parameters: {
    docs: {
      description: {
        story: `Chart components read only \`--m3-chart-*\` tokens. Each one defaults to an M3 system token,
whose own fallback is the baseline light value, so you can theme at three levels:

1. \`--md-sys-color-*\`: the whole app, including the charts, follows a generated M3 theme.
2. \`--m3-ext-<name>\`: re-theme one extended colour.
3. \`--m3-chart-<name>\`: override one chart token, e.g. \`--m3-chart-grid\`.`,
      },
    },
  },
  render: () => html`
    <table style="border-collapse:collapse;font:14px/20px Roboto,sans-serif;color:#1d1b20">
      <thead><tr style="text-align:left;border-bottom:1px solid #cac4d0">
        <th style="padding:8px 12px">Token</th><th style="padding:8px 12px">Default</th><th style="padding:8px 12px">Value</th>
      </tr></thead>
      <tbody>${Object.entries(CHART_TOKENS).map(([n, v]) => {
        const isColor = v.startsWith('var(--md-sys-color') || v.startsWith('var(--m3-ext');
        return html`<tr style="border-bottom:1px solid #cac4d0">
          <td style="padding:8px 12px"><code>--m3-chart-${n}</code></td>
          <td style="padding:8px 12px"><code>${v.replace(/var\((--[\w-]+), [^)]+\)/, '$1')}</code></td>
          <td style="padding:8px 12px">${isColor
            ? html`<span style="display:inline-flex;align-items:center;gap:8px"><span style="width:20px;height:20px;border-radius:4px;border:1px solid #cac4d0;background:${token(n as keyof typeof CHART_TOKENS)}"></span>${resolve(v)}</span>`
            : v}</td>
        </tr>`;
      })}</tbody>
    </table>`,
};

const MIN_DELTA_E = 8;

/** Light scheme from a seed: CSS custom properties plus the resulting series colours. */
function themeFor(seed: string): {vars: string; series: {name: string; hex: string}[]} {
  const theme = themeFromSourceColor(argbFromHex(seed));
  const scheme = theme.schemes.light.toJSON() as Record<string, number>;
  const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  const vars = Object.entries(scheme).map(([k, v]) => `--md-sys-color-${kebab(k)}:${hexFromArgb(v)}`);
  const primary = scheme['primary'];
  const ext: Record<string, string> = {};
  for (const [n, r] of Object.entries(EXTENDED_COLORS)) {
    // Re-harmonize each extended colour to the new primary, keeping its tone.
    const tone = Hct.fromInt(argbFromHex(r.color)).tone;
    const h = Hct.fromInt(Blend.harmonize(argbFromHex(r.color), primary));
    ext[n] = hexFromArgb(Hct.from(h.hue, h.chroma, tone).toInt());
    vars.push(`--m3-ext-${n}:${ext[n]}`);
  }
  const series = SERIES_ORDER.map((name) => ({
    name,
    hex: name === 'primary' ? hexFromArgb(primary)
      : name === 'tertiary' ? hexFromArgb(scheme['tertiary']) : ext[name],
  }));
  return {vars: vars.join(';'), series};
}

/** Same check as `npm run palette`: closest series pair under normal and CVD vision. */
function paletteCheck(series: {name: string; hex: string}[]) {
  const pairs = closestPairs(series);
  const ok = pairs.every((p) => p.deltaE >= MIN_DELTA_E);
  const box = ok
    ? 'background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)'
    : 'background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)';
  return html`<div role="status" style="${box};padding:12px 16px;border-radius:12px;font:14px/20px Roboto,sans-serif">
    <strong>${ok ? 'Series palette passes for this seed.' : 'Series colours clash for this seed.'}</strong>
    ${pairs.map((p) => html`<div>${p.mode}: closest pair ${p.a} / ${p.b}, ΔE ${p.deltaE.toFixed(1)}${
      p.deltaE < MIN_DELTA_E ? ' (below 8)' : ''}</div>`)}
    ${ok ? '' : html`<div style="margin-top:4px">To fix: check alternatives with
      <code>npm run palette -- --seed ${seedPlaceholder}</code>, then adjust the extended sources or order,
      or override <code>--m3-chart-series-*</code> for this theme.</div>`}
  </div>`;
}
const seedPlaceholder = '<hex>';

export const Theming: StoryObj<{seed: string}> = {
  args: {seed: '#006a60'},
  argTypes: {seed: {control: 'color', description: 'Seed colour for a generated M3 light scheme.'}},
  parameters: {
    docs: {
      description: {
        story: `The same components inside a wrapper that sets a generated M3 light scheme
(\`themeFromSourceColor\`), and re-harmonizes the extended colours to the new primary. No chart code
changes; change the seed to try other themes.

The panel above the charts runs the same check as \`npm run palette\`. A seed close to one of
the extended hues makes the new primary collide with that series (the default teal seed shows this), so
re-validate the palette whenever the theme changes.`,
      },
    },
  },
  render: ({seed}) => {
    const {vars, series} = themeFor(seed);
    return html`
    <div style="${vars};display:grid;gap:16px">
    ${paletteCheck(series)}
    <div style="background:var(--md-sys-color-surface);padding:16px;border-radius:16px;display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">
      <m3-grouped-bar-chart .data=${byRegion.filter((d) => ['Jan', 'Feb', 'Mar'].includes(d.key as string))} .options=${{title: 'Grouped bar', height: 260}}></m3-grouped-bar-chart>
      <m3-line-chart .data=${timeSeries} .options=${{title: 'Line', height: 260, axes: {bottom: {mapsTo: 'date', scaleType: 'time'}}}}></m3-line-chart>
      <m3-donut-chart .data=${shares} .options=${{title: 'Donut', height: 260}}></m3-donut-chart>
      <m3-gauge-chart .data=${[{group: 'value', value: 68}, {group: 'delta', value: 4}]} .options=${{title: 'Gauge'}}></m3-gauge-chart>
    </div></div>`;
  },
};
