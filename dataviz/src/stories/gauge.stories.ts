import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Gauge',
  ...chartMeta('m3-gauge-chart', `
Shows one value against a range, with an optional change indicator. \`<m3-gauge-chart>\`

**Data** follows carbon: \`[{group: 'value', value: 42}, {group: 'delta', value: -13.2}]\`.

**Options:** \`gauge.type\` (\`semi\` | \`full\`), \`gauge.status\` (\`good\` | \`warn\` | \`bad\`),
\`gauge.max\` (default 100, shown as %), \`gauge.arcWidth\`, \`gauge.label\`.

**Tokens:** the track uses \`--m3-chart-track\` (\`secondary-container\`) and the indicator uses
\`--m3-chart-gauge-indicator\` (\`primary\`), matching \`md-circular-progress\`. Status colours replace the
indicator: \`good\` = extended green, \`warn\` = extended amber, \`bad\` = \`md.sys.color.error\`. Status is
also stated in the accessible label, so colour is never the only cue.`),
};

const data = (value: number, delta?: number) => [
  {group: 'value', value},
  ...(delta === undefined ? [] : [{group: 'delta', value: delta}]),
];

export const Semicircle: Story = {
  args: {data: data(42, -13.2), options: {title: 'Storage used', gauge: {label: 'of 2 TB'}}},
};

export const FullRing: Story = {
  args: {data: data(76, 4.5), options: {title: 'Goal progress', gauge: {type: 'full'}}},
};

export const StatusGood: Story = {
  args: {data: data(88, 6), options: {title: 'Uptime score', gauge: {status: 'good'}}},
  parameters: describe('`status: "good"` uses the extended green token.'),
};

export const StatusWarning: Story = {
  args: {data: data(64, -3), options: {title: 'Budget used', gauge: {status: 'warn'}}},
};

export const StatusCritical: Story = {
  args: {data: data(93, 11), options: {title: 'CPU load', gauge: {status: 'bad'}}},
};

export const CustomMax: Story = {
  args: {data: data(3.4, 0.2), options: {title: 'Rating', gauge: {max: 5, numberFormatter: (n: number) => n.toFixed(1)}}},
  parameters: describe('Any range: set `gauge.max` and a `numberFormatter`.'),
};
