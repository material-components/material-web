/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import '@material/web/labs/gb/components/button/md-gb-button.js';
import '@material/web/labs/gb/components/snackbar/md-gb-snackbar.js';

import {type MaterialStoryInit} from './material-collection.js';
import {type SnackbarElement} from '@material/web/labs/gb/components/snackbar/snackbar-element.js';
import {adoptStyles} from '@material/web/labs/gb/styles/adopt-styles.js';
import {css, html, nothing, type TemplateResult} from 'lit';
import {createRef, ref} from 'lit/directives/ref.js';

import {styles as m3Styles} from '@material/web/labs/gb/styles/m3.css' with {type: 'css'}; // github-only
// import {styles as m3Styles} from '@material/web/labs/gb/styles/m3.cssresult.js'; // google3-only

/** Knob types for snackbar stories. */
export interface StoryKnobs {
  timeoutMs: string;
  message: string;
  action: string;
  hasCloseButton: boolean;
}

adoptStyles(document, [m3Styles]);

const styles = css`
  .demo-container {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 24px;
    box-sizing: border-box;
  }

  .demo-section {
    display: flex;
    flex-direction: column;
    gap: 16px;

    h2 {
      font: var(--md-sys-typescale-headline-sm);
      letter-spacing: var(--md-sys-typescale-headline-sm-tracking);
      margin: 0;
      color: var(--md-sys-color-on-surface);
    }
  }

  .static-grid {
    display: grid;
    grid-template-columns: repeat(2, max-content);
    gap: 24px;
  }

  /*
   * Each cell is a container the snackbar anchors to: it sits --bottom-offset
   * (16px) above the cell's bottom edge and, below the 600px breakpoint, 16px
   * in from each side. The fixed height fits the tallest example (a wrapped
   * action row) with clear space above, and lines up every snackbar's bottom
   * edge across the grid.
   */
  .cell-stage {
    background-color: var(--md-sys-color-surface-container-low);
    block-size: 176px;
    border: none;
    border-radius: 8px;
    box-sizing: border-box;
    inline-size: 376px;
    outline: 1px dashed var(--md-sys-color-outline-variant);
    position: relative;
  }

  .interactive-stage {
    align-items: center;
    background-color: var(--md-sys-color-surface-container-low);
    border: 2px dashed var(--md-sys-color-outline-variant);
    border-radius: 16px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    inline-size: 100%;
    justify-content: center;
    min-block-size: 240px;
    min-inline-size: 360px;
    overflow: hidden;
    padding: 24px;
    position: relative;
    resize: horizontal;
  }

  .demo-controls {
    display: flex;
    gap: 12px;
    margin-block-end: 16px;
  }

  .demo-hint {
    font: var(--md-sys-typescale-body-md);
    letter-spacing: var(--md-sys-typescale-body-md-tracking);
    color: var(--md-sys-color-on-surface-variant);
    text-align: center;
    margin: 0;
  }

  .behavior-grid {
    display: grid;
    grid-template-columns: repeat(2, 376px);
    gap: 24px;
  }

  .behavior-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .behavior-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;

    h3 {
      font: var(--md-sys-typescale-title-md);
      letter-spacing: var(--md-sys-typescale-title-md-tracking);
      margin: 0;
      color: var(--md-sys-color-on-surface);
    }
  }

  .behavior-status {
    font: var(--md-sys-typescale-label-md);
    letter-spacing: var(--md-sys-typescale-label-md-tracking);
    color: var(--md-sys-color-on-surface-variant);
  }

  .behavior-stage {
    background-color: var(--md-sys-color-surface-container-low);
    block-size: 160px;
    border-radius: 12px;
    box-sizing: border-box;
    inline-size: 100%;
    outline: 1px dashed var(--md-sys-color-outline-variant);
    padding: 16px;
    position: relative;
  }

  /*
   * Snackbars are viewport-fixed by default. These stages contain theirs so
   * each example anchors to its own stage instead of the viewport.
   */
  .cell-stage md-gb-snackbar,
  .interactive-stage md-gb-snackbar,
  .behavior-stage md-gb-snackbar {
    --position: absolute;
  }

  .scroll-page {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 24px;
    box-sizing: border-box;
  }

  .scroll-section {
    align-items: flex-start;
    background-color: var(--md-sys-color-surface-container-low);
    border-radius: 16px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 12px;
    justify-content: center;
    min-block-size: 100vh;
    padding: 24px;

    h2 {
      font: var(--md-sys-typescale-headline-sm);
      letter-spacing: var(--md-sys-typescale-headline-sm-tracking);
      margin: 0;
      color: var(--md-sys-color-on-surface);
    }
  }
`;

interface StaticExample {
  /**
   * A string is passed as `label-text`; a template is slotted, so two-line
   * labels can break where Figma breaks them.
   */
  label: string | TemplateResult;
  action?: string;
  close?: boolean;
}

// Figma 44:43717 "Examples", row-major: without close on the left, with close
// on the right.
const staticExamples: StaticExample[] = [
  {label: 'Single-line snackbar'},
  {label: 'Single-line snackbar with close affordance', close: true},
  {label: 'Single-line snackbar with action', action: 'Action'},
  {label: 'Single-line snackbar with action', action: 'Action', close: true},
  {label: html`Two-line snackbar<br />without action`},
  {label: html`Two-line snackbar with<br />close affordance`, close: true},
  {label: html`Two-line snackbar<br />with action`, action: 'Action'},
  {
    label: html`Two-line snackbar with longer<br />action and close affordance`,
    action: 'Action',
    close: true,
  },
  {
    label: html`Two-line snackbar with<br />longer action`,
    action: 'Longer Action',
  },
  {
    label: html`Two-line snackbar with longer<br />action and close affordance`,
    action: 'Longer Action',
    close: true,
  },
];

const playground: MaterialStoryInit<StoryKnobs> = {
  name: 'Playground',
  styles,
  render(knobs) {
    const snackbarRef = createRef<SnackbarElement>();

    return html`
      <div class="demo-container">
        <section class="demo-section">
          <h2>Interactive</h2>
          <div class="demo-controls">
            <md-gb-button
              color="filled"
              @click=${() => snackbarRef.value?.show()}>
              Show Snackbar
            </md-gb-button>
            <md-gb-button
              color="outlined"
              @click=${() => snackbarRef.value?.close()}>
              Close Snackbar
            </md-gb-button>
          </div>
          <div class="interactive-stage">
            <p class="demo-hint">
              Drag the corner to resize: below a 600px container width the
              snackbar uses the compact layout. With the default timeout,
              snackbars with an action stay open until acted on or dismissed;
              clear the action knob and click Close then Show to see the 5s
              auto-dismiss.
            </p>
            <md-gb-snackbar
              ${ref(snackbarRef)}
              open
              .labelText=${knobs.message}
              timeout-ms=${knobs.timeoutMs === 'default'
                ? nothing
                : knobs.timeoutMs}
              .actionLabel=${knobs.action}
              ?has-close-button=${knobs.hasCloseButton}>
            </md-gb-snackbar>
          </div>
        </section>

        <section class="demo-section">
          <h2>Static examples</h2>
          <div class="static-grid">
            ${staticExamples.map(
              ({label, action = '', close = false}) => html`
                <div class="cell-stage">
                  <md-gb-snackbar
                    open
                    timeout-ms="-1"
                    ?has-close-button=${close}
                    label-text=${typeof label === 'string' ? label : ''}
                    action-label=${action}
                    @close=${(e: Event) => {
                      e.preventDefault();
                    }}
                    >${typeof label === 'string'
                      ? nothing
                      : label}</md-gb-snackbar
                  >
                </div>
              `,
            )}
          </div>
        </section>
      </div>
    `;
  },
};

const scrolledPageSections = ['Top', 'Middle', 'Bottom'];

const scrolledPage: MaterialStoryInit<StoryKnobs> = {
  name: 'Scrolled page',
  styles,
  render(knobs) {
    const snackbarRef = createRef<SnackbarElement>();

    return html`
      <div class="scroll-page">
        ${scrolledPageSections.map(
          (section) => html`
            <section class="scroll-section">
              <h2>${section} of the page</h2>
              <p class="demo-hint">
                Scroll anywhere and show the snackbar: it appears at the bottom
                of the viewport, not at the bottom of the first screen.
              </p>
              <md-gb-button
                color="filled"
                @click=${() => snackbarRef.value?.show()}>
                Show snackbar
              </md-gb-button>
            </section>
          `,
        )}
        <md-gb-snackbar
          ${ref(snackbarRef)}
          .labelText=${knobs.message}
          timeout-ms=${knobs.timeoutMs === 'default'
            ? nothing
            : knobs.timeoutMs}
          .actionLabel=${knobs.action}
          ?has-close-button=${knobs.hasCloseButton}>
        </md-gb-snackbar>
      </div>
    `;
  },
};

interface AutoDismissExample {
  title: string;
  description: string;
  labelText: string;
  actionLabel?: string;
  slottedAction?: string;
  timeoutMs?: string;
  hasCloseButton?: boolean;
}

const autoDismissExamples: AutoDismissExample[] = [
  {
    title: 'Non-actionable (default 5s)',
    description: 'No action and no timeout-ms: auto-dismisses after 5s.',
    labelText: 'Draft saved',
  },
  {
    title: 'Built-in action (stays open)',
    description: 'action-label set, no timeout-ms: stays open until dismissed.',
    labelText: 'Conversation archived',
    actionLabel: 'Undo',
    hasCloseButton: true,
  },
  {
    title: 'Slotted action (stays open)',
    description: 'slot="action" set, no timeout-ms: stays open until dismissed.',
    labelText: 'Photo moved to trash',
    slottedAction: 'Undo',
    hasCloseButton: true,
  },
  {
    title: 'Actionable + explicit 3000ms',
    description: 'action-label with explicit timeout-ms="3000": closes after 3s.',
    labelText: 'Message sent',
    actionLabel: 'Undo',
    timeoutMs: '3000',
    hasCloseButton: true,
  },
];

const autoDismiss: MaterialStoryInit<StoryKnobs> = {
  name: 'Auto-dismiss',
  styles,
  render() {
    return html`
      <div class="demo-container">
        <section class="demo-section">
          <h2>Auto-dismiss defaults</h2>
          <div class="behavior-grid">
            ${autoDismissExamples.map((example) => {
              const snackbarRef = createRef<SnackbarElement>();
              const statusRef = createRef<HTMLSpanElement>();
              const setStatus = (text: string) => {
                if (statusRef.value) {
                  statusRef.value.textContent = text;
                }
              };

              return html`
                <div class="behavior-card">
                  <div class="behavior-header">
                    <h3>${example.title}</h3>
                    <span class="behavior-status" ${ref(statusRef)}>Open</span>
                  </div>
                  <div class="demo-controls">
                    <md-gb-button
                      color="filled"
                      @click=${() => snackbarRef.value?.show()}>
                      Show
                    </md-gb-button>
                    <md-gb-button
                      color="outlined"
                      @click=${() => snackbarRef.value?.close()}>
                      Close
                    </md-gb-button>
                  </div>
                  <div class="behavior-stage">
                    <p class="demo-hint">${example.description}</p>
                    <md-gb-snackbar
                      ${ref(snackbarRef)}
                      open
                      label-text=${example.labelText}
                      action-label=${example.actionLabel ?? ''}
                      timeout-ms=${example.timeoutMs ?? nothing}
                      ?has-close-button=${example.hasCloseButton ?? false}
                      @open=${() => {
                        setStatus('Open');
                      }}
                      @closed=${(e: CustomEvent<{reason: string}>) => {
                        setStatus(`Closed (${e.detail.reason})`);
                      }}>
                      ${example.slottedAction
                        ? html`<button type="button" slot="action">
                            ${example.slottedAction}
                          </button>`
                        : nothing}
                    </md-gb-snackbar>
                  </div>
                </div>
              `;
            })}
          </div>
        </section>
      </div>
    `;
  },
};

/** Snackbar demo stories. */
export const stories = [playground, autoDismiss, scrolledPage];
