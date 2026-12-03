/**
 * Chart token layer.
 *
 * Components never use raw colours. Every visual value is read through a
 * `--m3-chart-*` custom property whose fallback is an M3 system token
 * (`--md-sys-*`), whose own fallback is the baseline light value. That gives
 * three theming levels:
 *   1. Set `--md-sys-color-*` (e.g. from a generated M3 theme): charts follow.
 *   2. Set `--m3-ext-<name>` to re-theme an extended colour.
 *   3. Set `--m3-chart-*` to override a single chart token.
 */
import {css, unsafeCSS} from 'lit';
import {EXTENDED_COLORS, SERIES_ORDER} from './extended-colors.js';

const sys = (name: string, fallback: string) => `var(--md-sys-color-${name}, ${fallback})`;
const ext = (name: keyof typeof EXTENDED_COLORS) =>
  `var(--m3-ext-${name}, ${EXTENDED_COLORS[name].color})`;

/** Baseline-light system colours used by charts. */
const SYS = {
  primary: sys('primary', '#6750a4'),
  tertiary: sys('tertiary', '#7d5260'),
  error: sys('error', '#b3261e'),
  surface: sys('surface', '#fef7ff'),
  onSurface: sys('on-surface', '#1d1b20'),
  onSurfaceVariant: sys('on-surface-variant', '#49454f'),
  outline: sys('outline', '#79747e'),
  outlineVariant: sys('outline-variant', '#cac4d0'),
  inverseSurface: sys('inverse-surface', '#322f35'),
  inverseOnSurface: sys('inverse-on-surface', '#f5eff7'),
  surfaceContainer: sys('surface-container', '#f3edf7'),
  surfaceContainerHighest: sys('surface-container-highest', '#e6e0e9'),
  secondaryContainer: sys('secondary-container', '#e8def8'),
};

/** Token name -> default value (an M3 system or extended token). */
export const CHART_TOKENS = {
  'surface': SYS.surface,
  'axis': SYS.outline,
  'grid': SYS.outlineVariant,
  'label': SYS.onSurfaceVariant,
  'title': SYS.onSurface,
  'tooltip-container': SYS.inverseSurface,
  'tooltip-text': SYS.inverseOnSurface,
  'skeleton': SYS.surfaceContainerHighest,
  'skeleton-highlight': SYS.surfaceContainer,
  'threshold': SYS.error,
  'track': SYS.secondaryContainer,
  'gauge-indicator': SYS.primary,
  'focus': sys('secondary', '#625b71'),
  'mark-separator': SYS.surface,
  'status-good': ext('green'),
  'status-warn': ext('amber'),
  'status-bad': SYS.error,
  'dim-opacity': '0.3',
  'area-opacity': '0.3',
  'stacked-area-opacity': '0.7',
  'bubble-opacity': '0.6',
  'bar-shape': 'var(--md-sys-shape-corner-extra-small, 4px)',
} as const;

export type ChartToken = keyof typeof CHART_TOKENS;

/** `var(--m3-chart-<name>, <default>)` for use in styles. */
export function token(name: ChartToken): string {
  return `var(--m3-chart-${name}, ${CHART_TOKENS[name]})`;
}

/** Default value of each categorical series token, in order. */
export const SERIES_DEFAULTS: string[] = SERIES_ORDER.map((n) =>
  n === 'primary' ? SYS.primary : n === 'tertiary' ? SYS.tertiary : ext(n),
);

/** CSS colour for the nth group (0-based). Always a token reference. */
export function seriesColor(index: number): string {
  const i = index % SERIES_DEFAULTS.length;
  return `var(--m3-chart-series-${i + 1}, ${SERIES_DEFAULTS[i]})`;
}

const TYPESCALE = {
  'label-small': ['500', '11px', '16px'],
  'label-medium': ['500', '12px', '16px'],
  'body-small': ['400', '12px', '16px'],
  'body-medium': ['400', '14px', '20px'],
  'title-small': ['500', '14px', '20px'],
  'title-medium': ['500', '16px', '24px'],
  'headline-small': ['400', '24px', '32px'],
  'display-small': ['400', '36px', '44px'],
} as const;

/** CSS declarations for an M3 typescale role, reading md.sys.typescale tokens. */
export function typescale(role: keyof typeof TYPESCALE) {
  const [w, s, lh] = TYPESCALE[role];
  const v = `--md-sys-typescale-${role}`;
  return unsafeCSS(`
    font-family: var(${v}-font, var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif));
    font-weight: var(${v}-weight, ${w});
    font-size: var(${v}-size, ${s});
    line-height: var(${v}-line-height, ${lh});`);
}

/** Lit `css` helper for a token. */
export const tk = (name: ChartToken) => unsafeCSS(token(name));

/** M3 motion tokens (emphasized decelerate for entry, standard for updates). */
export const motion = css`
  --_enter-easing: var(--md-sys-motion-easing-emphasized-decelerate, cubic-bezier(0.05, 0.7, 0.1, 1));
  --_enter-duration: var(--md-sys-motion-duration-long2, 500ms);
  --_update-easing: var(--md-sys-motion-easing-standard, cubic-bezier(0.2, 0, 0, 1));
  --_update-duration: var(--md-sys-motion-duration-short4, 200ms);
`;
