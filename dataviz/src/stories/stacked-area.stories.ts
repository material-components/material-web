import {timeSeries} from './data.js';
import {Story, chartMeta} from './helpers.js';

export default {
  title: 'Charts/Area/Stacked',
  ...chartMeta('m3-stacked-area-chart', `
Stacks series to show the total over time and each part's contribution. \`<m3-stacked-area-chart>\`

**When to use:** totals over time with a few components. Only the bottom layer has a flat baseline.

**Tokens:** layers use \`--m3-chart-stacked-area-opacity\` (0.7) with a line on each layer's top edge.
The tooltip lists each layer's own value and the total.`),
};

export const TimeSeries: Story = {
  args: {data: timeSeries, options: {title: 'Total usage by product', axes: {bottom: {mapsTo: 'date', scaleType: 'time'}}}},
};

export const Curved: Story = {
  args: {data: timeSeries, options: {title: 'Total usage by product', curve: 'monotone', axes: {bottom: {mapsTo: 'date', scaleType: 'time'}}}},
};
