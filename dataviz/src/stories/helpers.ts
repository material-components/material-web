import {html} from 'lit';
import {unsafeStatic, html as staticHtml} from 'lit/static-html.js';
import type {Meta, StoryObj} from '@storybook/web-components-vite';
import '../index.js';
import type {ChartOptions, DataRow} from '../internal/types.js';

export interface ChartArgs {
  data: DataRow[];
  options: ChartOptions;
}

export type Story = StoryObj<ChartArgs>;

/** Shared meta for a chart tag: renders `<tag .data .options>` at full width. */
export function chartMeta(tag: string, description: string): Omit<Meta<ChartArgs>, 'title'> {
  const t = unsafeStatic(tag);
  return {
    component: tag,
    render: ({data, options}) =>
      staticHtml`<div style="max-width: 760px"><${t} .data=${data} .options=${options}></${t}></div>`,
    argTypes: {
      data: {control: 'object', description: 'Carbon-style rows: `{group, key | date, value}`.'},
      options: {control: 'object', description: 'Chart options (title, axes, legend, tooltip, thresholds…).'},
    },
    parameters: {docs: {description: {component: description}}},
  };
}

/** Story-level description helper. */
export const describe = (text: string) => ({docs: {description: {story: text}}});

export {html};
