import type {Preview} from '@storybook/web-components-vite';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {expanded: true},
    backgrounds: {disable: true},
    options: {
      storySort: {order: ['Introduction', 'Foundations', ['Colour palette', 'Tokens', 'Theming'], 'Charts']},
    },
  },
};
export default preview;
