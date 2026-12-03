import {scatterData} from './data.js';
import {Story, chartMeta} from './helpers.js';

export default {
  title: 'Charts/Scatter',
  ...chartMeta('m3-scatter-chart', `
Plots individual observations on two continuous axes to show correlation, clusters and outliers.
\`<m3-scatter-chart>\`

**Axes:** defaults to \`date\` (time) on the bottom and \`value\` on the left. Both axes can be linear; set
\`mapsTo\` to any field. Neither axis is forced to include zero, and both draw grid lines.

**Interaction:** the nearest point within 32px is highlighted, and its group stays at full strength while the
others dim.`),
};

export const TimeSeries: Story = {
  args: {data: scatterData, options: {title: 'Orders over time'}},
};

export const TwoNumericAxes: Story = {
  args: {
    data: scatterData.map((d, i) => ({...d, units: 20 + ((i * 37) % 90)})),
    options: {
      title: 'Value vs units',
      axes: {bottom: {mapsTo: 'units', scaleType: 'linear', title: 'Units'}, left: {mapsTo: 'value', scaleType: 'linear', title: 'Value'}},
    },
  },
};
