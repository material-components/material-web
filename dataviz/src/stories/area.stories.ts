import {timeSeries} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Area/Simple',
  ...chartMeta('m3-area-chart', `
A line chart with the area to the baseline filled, to emphasise volume. \`<m3-area-chart>\`

**When to use:** one series, or a few that overlap little. For parts of a total, use the stacked area chart.

**Tokens:** the fill is the series colour at \`--m3-chart-area-opacity\` (0.3), with a 2px line on top.
The value axis starts at zero.`),
};

const time = {bottom: {mapsTo: 'date', scaleType: 'time' as const}};

export const SingleSeries: Story = {
  args: {data: timeSeries.filter((d) => d.group === 'Product A'), options: {title: 'Product A usage', axes: time}},
};

export const MultipleSeries: Story = {
  args: {data: timeSeries, options: {title: 'Usage by product', axes: time, curve: 'monotone'}},
  parameters: describe('Overlapping areas stay translucent, so the lines show where they cross.'),
};
