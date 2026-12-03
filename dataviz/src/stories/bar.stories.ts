import {byRegion, quarterly, withNegatives} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Bar/Simple',
  ...chartMeta('m3-bar-chart', `
Compares a single value across categories. \`<m3-bar-chart>\`

**When to use:** ranking or comparing discrete categories. Start the value axis at zero (default).

**Orientation** follows carbon: put the \`labels\` scale on \`bottom\` for vertical bars, or on
\`left\` for horizontal bars (better for long category names).

**Tokens:** bars use \`--m3-chart-series-1\` (\`md.sys.color.primary\`), with the data end rounded to
\`md.sys.shape.corner.extra-small\`. Grid lines use \`outline-variant\` and axes use \`outline\`.

**Interaction:** hover or use the arrow keys to see a tooltip (M3 plain tooltip, \`inverse-surface\`).
The toolbar opens the data as a table (\`md-dialog\`) or downloads CSV (\`md-menu\`).`),
};

export const Vertical: Story = {
  args: {
    data: quarterly,
    options: {title: 'Revenue by quarter', axes: {left: {mapsTo: 'value', scaleType: 'linear', title: 'Revenue (USD)'}, bottom: {mapsTo: 'key', scaleType: 'labels'}}},
  },
};

export const Horizontal: Story = {
  args: {
    data: quarterly,
    options: {title: 'Revenue by quarter', axes: {left: {mapsTo: 'key', scaleType: 'labels'}, bottom: {mapsTo: 'value', scaleType: 'linear'}}},
  },
  parameters: describe('Swap the axes to lay bars out horizontally.'),
};

export const NegativeValues: Story = {
  args: {data: withNegatives, options: {title: 'Daily net change'}},
  parameters: describe('Negative bars grow down from a zero line and round their bottom corners.'),
};

export const WithThreshold: Story = {
  args: {
    data: quarterly,
    options: {title: 'Revenue vs target', thresholds: [{value: 40000, label: 'Target'}]},
  },
  parameters: describe('Thresholds draw a dashed line in `--m3-chart-threshold` (`md.sys.color.error` by default).'),
};

export const Loading: Story = {
  args: {data: quarterly, options: {title: 'Revenue by quarter', data: {loading: true}}},
  parameters: describe('`options.data.loading` shows a skeleton in `surface-container-highest`.'),
};

export const Empty: Story = {
  args: {data: [], options: {title: 'Revenue by quarter'}},
};

export const ManyGroups: Story = {
  args: {data: byRegion.filter((d) => d.key === 'Jan').map((d) => ({...d, key: d.group})), options: {title: 'January by region'}},
  parameters: describe('When each bar is its own group, bars take successive series colours and the legend appears.'),
};
