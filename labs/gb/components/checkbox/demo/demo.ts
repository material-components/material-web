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
import {type CheckboxElement} from '@material/web/labs/gb/components/checkbox/checkbox-element.js';
import {boolInput, Knob, textInput} from './index.js';

import {stories, type StoryKnobs} from './stories.js';

const syncedContainers = new WeakSet<HTMLElement>();

const collection: MaterialCollection<KnobTypesToKnobs<StoryKnobs>> =
  new MaterialCollection('Checkbox', [
    new Knob('label', {ui: textInput(), defaultValue: 'Label'}),
    new Knob('checked', {
      ui: boolInput(),
      defaultValue: false,
      wiring: (_knob, _value, container) => {
        if (syncedContainers.has(container)) return;
        syncedContainers.add(container);
        container.addEventListener('input', (event) => {
          const target = event.target;
          if (
            !(target instanceof HTMLElement) ||
            !target.matches('md-gb-checkbox[data-playground]')
          ) {
            return;
          }
          const checkbox = target as CheckboxElement;
          collection.knobs.set('checked', checkbox.checked);
          collection.knobs.set('indeterminate', checkbox.indeterminate);
        });
      },
    }),
    new Knob('indeterminate', {ui: boolInput(), defaultValue: false}),
    new Knob('error', {ui: boolInput(), defaultValue: false}),
    new Knob('disabled', {ui: boolInput(), defaultValue: false}),
  ]);

collection.addStories(...materialInitsToStoryInits(stories));

setUpDemo(collection, {fonts: 'roboto', icons: 'material-symbols'});
