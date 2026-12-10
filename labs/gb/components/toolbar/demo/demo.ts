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

import {type ElevationOption, stories, type StoryKnobs} from './stories.js';

const collection = new MaterialCollection<KnobTypesToKnobs<StoryKnobs>>(
  'Toolbar',
  [
    new Knob('Use vibrant colors', {ui: boolInput()}),
    new Knob('Use vertical orientation', {ui: boolInput()}),
    new Knob('Use docked layout', {ui: boolInput()}),
    new Knob('Hide labels', {ui: boolInput()}),
    new Knob('Elevation level', {
      defaultValue: 'default',
      ui: selectDropdown<ElevationOption>({
        options: [
          {value: 'default', label: 'Default'},
          {value: 'level0', label: 'Level 0'},
          {value: 'level1', label: 'Level 1'},
          {value: 'level2', label: 'Level 2'},
          {value: 'level3', label: 'Level 3'},
          {value: 'level4', label: 'Level 4'},
          {value: 'level5', label: 'Level 5'},
        ],
      }),
    }),
    new Knob('Disable undo', {ui: boolInput()}),
    new Knob('Disable edit', {ui: boolInput()}),
    new Knob('Disable share', {ui: boolInput()}),
  ],
);

collection.addStories(...materialInitsToStoryInits(stories));

setUpDemo(collection, {fonts: 'roboto', icons: 'material-symbols'});
