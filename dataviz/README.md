# m3-charts

Material 3 data visualization components, built with Lit and `@material/web`. The chart types follow
[Carbon Charts](https://charts.carbondesignsystem.com/). This is a separate package inside the
material-web repo, and is excluded from the root build and publish.

- **Charts:** bar (simple, grouped, stacked; vertical or horizontal), line, area, stacked area,
  histogram, scatter, bubble, pie, donut and gauge.
- **Theme:** M3 baseline light only, with no dark mode. Every colour is a token reference that falls back
  through `--m3-chart-*` → `--md-sys-color-*` / `--m3-ext-*` → the baseline value.
- **Chart controls:** `md-filter-chip` legend, `md-icon-button` + `md-menu` toolbar, `md-dialog` data table.
- **Data:** carbon format, `{group, key | date, value}`.

## Scripts

| Command | What it does |
|---|---|
| `npm run storybook` | Storybook dev server on :6006 (component docs and demos) |
| `npm run build-storybook` | Static Storybook in `storybook-static/` |
| `npm run palette` | Regenerate and validate the extended palette (`src/tokens/extended-colors.ts`) |
| `npm run palette -- --seed '#hex'` | Validate the series palette against a themed scheme (no write) |
| `npm run typecheck` / `npm run build` | Type-check / compile the library to `dist/` |

## Layout

```
src/
  tokens/      tokens.ts (chart token layer), extended-colors.ts (generated)
  internal/    base-chart.ts (shell, legend, tooltip, keyboard, toolbar), cartesian-chart.ts (scales, axes)
  charts/      bar, line/area, histogram, scatter/bubble, pie/donut, gauge
  stories/     Storybook stories and docs
scripts/       generate-palette.mjs, color-check.mjs (contrast and colour-blindness checks)
```

## Palette

The series order is primary, teal, amber, blue, pink, green, sky, tertiary. Series 2–7 are extended
colours harmonized to the primary. Each passes 3:1 contrast against `surface`, and the closest pair is at
least ΔE 8 apart under deuteranopia and protanopia simulation. If you theme with a new seed, re-run
`npm run palette -- --seed`, because a seed near an extended hue (for example teal) collides with that series.
