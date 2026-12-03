import {bubbleData} from './data.js';
import {Story, chartMeta, describe} from './helpers.js';

export default {
  title: 'Charts/Bubble',
  ...chartMeta('m3-bubble-chart', `
A scatter chart with a third value encoded as bubble area. \`<m3-bubble-chart>\`

**Options:** \`bubble.radiusMapsTo\` picks the field for size (default \`radius\`), and
\`bubble.radiusRange\` sets the pixel range \`[min, max]\`. Radius uses a square-root scale so area is
proportional to value.

**Tokens:** fills use \`--m3-chart-bubble-opacity\` (0.6) with a solid stroke in the series colour. Large
bubbles are drawn first so small ones stay visible.`),
};

const axes = {
  bottom: {mapsTo: 'sales', scaleType: 'linear' as const, title: 'Sales'},
  left: {mapsTo: 'profit', scaleType: 'linear' as const, title: 'Profit'},
};

export const Default: Story = {
  args: {data: bubbleData, options: {title: 'Sales, profit and surplus by region', axes, bubble: {radiusMapsTo: 'surplus'}}},
};

export const CustomRadiusRange: Story = {
  args: {data: bubbleData, options: {title: 'Smaller bubbles', axes, bubble: {radiusMapsTo: 'surplus', radiusRange: [2, 14]}}},
  parameters: describe('Smaller radii reduce overlap in dense data.'),
};
