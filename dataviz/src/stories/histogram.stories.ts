import {histogramData} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Histogram',
  ...chartMeta('m3-histogram-chart', `
Shows how numeric values are distributed by counting them into bins. \`<m3-histogram-chart>\`

**Data:** raw observations, e.g. \`{group: 'Team A', value: 31}\`. The chart bins them itself.

**Options:** \`bins.count\` sets the approximate number of bins (default 10). Bin edges snap to round numbers
and stay fixed when groups are toggled. Several groups stack within each bin.

**Details:** bars touch (1px gap) because bins are continuous, unlike a bar chart's categories.`),
};

export const SingleGroup: Story = {
  args: {data: histogramData.filter((d) => d.group === 'Team A'), options: {title: 'Response time', axes: {bottom: {title: 'Seconds'}}}},
};

export const StackedGroups: Story = {
  args: {data: histogramData, options: {title: 'Response time by team', axes: {bottom: {title: 'Seconds'}}}},
};

export const MoreBins: Story = {
  args: {data: histogramData, options: {title: 'Response time by team', bins: {count: 25}}},
  parameters: describe('`bins: {count: 25}` for a finer distribution.'),
};
