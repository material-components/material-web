import {byRegion, timeSeries} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Line',
  ...chartMeta('m3-line-chart', `
Shows change over a continuous dimension, usually time. \`<m3-line-chart>\`

**When to use:** trends and comparing the shape of several series. The value axis does not force zero.

**Interaction:** hover anywhere in the plot. The nearest x position shows a ruler and a tooltip listing every
visible series. Arrow keys step through x positions.

**Options:** \`curve\` (\`linear\` | \`monotone\` | \`step\`), \`points.enabled\`, \`points.radius\`.
Lines are 2px; point markers have a \`surface\` outline so overlapping points stay readable.`),
};

export const TimeSeries: Story = {
  args: {
    data: timeSeries,
    options: {title: 'Weekly active users', axes: {bottom: {mapsTo: 'date', scaleType: 'time'}, left: {mapsTo: 'value', scaleType: 'linear'}}},
  },
};

export const Categorical: Story = {
  args: {data: byRegion, options: {title: 'Sales by month'}},
};

export const Curved: Story = {
  args: {
    data: timeSeries,
    options: {title: 'Weekly active users', curve: 'monotone', points: {enabled: false}, axes: {bottom: {mapsTo: 'date', scaleType: 'time'}}},
  },
  parameters: describe('`curve: "monotone"` smooths the line without overshooting the data.'),
};

export const WithThreshold: Story = {
  args: {
    data: timeSeries,
    options: {title: 'Weekly active users', thresholds: [{value: 40000, label: 'Goal'}], axes: {bottom: {mapsTo: 'date', scaleType: 'time'}}},
  },
};
