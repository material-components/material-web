import {shares} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Donut',
  ...chartMeta('m3-donut-chart', `
A pie chart with an open centre that shows the total or a key figure. \`<m3-donut-chart>\`

**Options:** \`donut.center.label\` (default "Total"), \`donut.center.number\` (default: the sum of visible
slices), \`donut.center.numberFormatter\`.

**Typography:** the centre number uses \`md.sys.typescale.display-small\` (or \`headline-small\` on small
charts), and the label uses \`label-medium\` in \`on-surface-variant\`.`),
};

export const Default: Story = {
  args: {data: shares, options: {title: 'Traffic sources', height: 360}},
};

export const CustomCenter: Story = {
  args: {
    data: shares,
    options: {title: 'Traffic sources', height: 360, donut: {center: {label: 'Visits', numberFormatter: (n: number) => `${Math.round(n / 1000)}K`}}},
  },
  parameters: describe('Format the centre number, e.g. abbreviated thousands.'),
};
