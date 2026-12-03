import {byRegion} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Bar/Grouped',
  ...chartMeta('m3-grouped-bar-chart', `
Compares several groups within each category, side by side. \`<m3-grouped-bar-chart>\`

**When to use:** comparing up to about 5 groups per category. For more, consider a line chart or small multiples.

**Legend:** an \`md-chip-set\` of \`md-filter-chip\`s. Toggling a chip hides the group; hovering or
focusing a chip highlights it and dims the others to \`--m3-chart-dim-opacity\`.

**Colour:** groups take series colours in order, starting at \`primary\`. Colours stay fixed per group when
groups are toggled.`),
};

export const Vertical: Story = {
  args: {data: byRegion, options: {title: 'Sales by region', axes: {left: {title: 'Sales'}}}},
};

export const Horizontal: Story = {
  args: {
    data: byRegion.filter((d) => ['Jan', 'Feb', 'Mar'].includes(d.key as string)),
    options: {title: 'Sales by region', height: 420, axes: {left: {mapsTo: 'key', scaleType: 'labels'}, bottom: {mapsTo: 'value', scaleType: 'linear'}}},
  },
};

export const LegendTop: Story = {
  args: {data: byRegion, options: {title: 'Sales by region', legend: {position: 'top'}}},
  parameters: describe('`options.legend.position: "top"` moves the legend above the plot.'),
};
