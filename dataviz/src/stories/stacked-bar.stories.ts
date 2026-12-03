import {byRegion} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Bar/Stacked',
  ...chartMeta('m3-stacked-bar-chart', `
Shows a total per category and how each group contributes to it. \`<m3-stacked-bar-chart>\`

**When to use:** part-to-whole across categories when the total matters. Only the bottom segment shares a
baseline, so comparing middle segments is hard; keep to about 5 groups.

**Details:** segments are separated by a 1px \`--m3-chart-mark-separator\` (\`surface\`) line, and only the
outermost segment is rounded. Tooltips show the segment value and the category total. Negative values
stack below zero.`),
};

export const Vertical: Story = {
  args: {data: byRegion, options: {title: 'Sales by region'}},
};

export const Horizontal: Story = {
  args: {
    data: byRegion,
    options: {title: 'Sales by region', axes: {left: {mapsTo: 'key', scaleType: 'labels'}, bottom: {mapsTo: 'value', scaleType: 'linear'}}},
  },
};

export const WithThreshold: Story = {
  args: {data: byRegion, options: {title: 'Sales vs capacity', thresholds: [{value: 80000, label: 'Capacity'}]}},
  parameters: describe('Thresholds work on any cartesian chart.'),
};
