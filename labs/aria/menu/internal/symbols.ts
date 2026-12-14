/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview Unique symbols and type guards for members that the menu
 * elements share with each other but that are not part of any of their public
 * APIs.
 */

import type {AriaFieldsetElement} from '../fieldset.js';
import type {AriaMenuitemElement} from '../menuitem.js';
import type {AriaMenulistElement} from '../menulist.js';

/** Marker to identify `AriaMenulistElement` instances. */
export const isMenulist: unique symbol = Symbol('isMenulist');

/** Marker to identify `AriaFieldsetElement` instances. */
export const isFieldset: unique symbol = Symbol('isFieldset');

/** Marker to identify `AriaMenuitemElement` instances. */
export const isMenuitem: unique symbol = Symbol('isMenuitem');

/** Returns whether `node` is an upgraded `AriaMenulistElement`. */
export function isMenulistElement(node: Node): node is AriaMenulistElement {
  return isMenulist in node;
}

/** Returns whether `node` is an upgraded `AriaFieldsetElement`. */
export function isFieldsetElement(node: Node): node is AriaFieldsetElement {
  return isFieldset in node;
}

/** Returns whether `node` is an upgraded `AriaMenuitemElement`. */
export function isMenuitemElement(node: Node): node is AriaMenuitemElement {
  return isMenuitem in node;
}

/** Defined by `AriaMenuitemElement`. */
export const updateUsedValues: unique symbol = Symbol('updateUsedValues');

/** Defined by `AriaMenuitemElement`. */
export const setCheckedness: unique symbol = Symbol('setCheckedness');

/** Defined by `AriaMenuitemElement` to re-run ancestor discovery after late upgrades. */
export const refreshAncestorCache: unique symbol = Symbol(
  'refreshAncestorCache',
);

/** Defined by `AriaFieldsetElement`. */
export const resetMenuitemCheckedness: unique symbol = Symbol(
  'resetMenuitemCheckedness',
);
