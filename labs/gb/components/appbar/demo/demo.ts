/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import './material-collection.js';
import './index.js';

import {
  type KnobTypesToKnobs,
  MaterialCollection,
  materialInitsToStoryInits,
  setUpDemo,
} from './material-collection.js';
import {boolInput, Knob, selectDropdown} from './index.js';

import {
  type AppBarSize,
  type AppBarVariant,
  stories,
  type StoryKnobs,
} from './stories.js';

const collection = new MaterialCollection<KnobTypesToKnobs<StoryKnobs>>(
  'App Bar',
  [
    new Knob('size', {
      ui: selectDropdown<AppBarSize>({
        options: [
          {value: 'sm', label: 'Small (sm)'},
          {value: 'md', label: 'Medium (md)'},
          {value: 'lg', label: 'Large (lg)'},
        ],
      }),
      defaultValue: 'sm',
    }),
    new Knob('variant', {
      ui: selectDropdown<AppBarVariant>({
        options: [
          {value: 'standard', label: 'Standard'},
          {value: 'search', label: 'Search'},
        ],
      }),
      defaultValue: 'standard',
    }),
    new Knob('showSubtitle', {ui: boolInput(), defaultValue: true}),
    new Knob('scrolled', {ui: boolInput(), defaultValue: false}),
  ],
);

collection.addStories(...materialInitsToStoryInits(stories));

setUpDemo(collection, {fonts: 'roboto', icons: 'material-symbols'});
