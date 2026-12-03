import {shares} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Pie',
  ...chartMeta('m3-pie-chart', `
Shows parts of a single whole. \`<m3-pie-chart>\`

**When to use:** 2 to 5 slices whose shares differ clearly. For more slices or precise comparison, use a
bar chart.

**Data:** one row per slice, \`{group, value}\`. Slices are sorted largest first (\`pie.sort: false\`
keeps data order). Percentage labels appear outside slices of 3% or more (\`pie.labels.enabled\`).

**Interaction:** the hovered or focused slice grows by 6px. The tooltip shows the value and its share.`),
};

export const Default: Story = {
  args: {data: shares, options: {title: 'Traffic sources', height: 360}},
};

export const WithoutLabels: Story = {
  args: {data: shares, options: {title: 'Traffic sources', pie: {labels: {enabled: false}}}},
  parameters: describe('Turn labels off when space is tight; the legend and tooltips still identify slices.'),
};
