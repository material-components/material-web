import {svg} from 'lit';

// Material Symbols paths, inlined so charts don't depend on an icon font.
const icon = (d: string) =>
  svg`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d=${d}></path></svg>`;

export const ICON_TABLE = icon(
  'M10 10.02h5V21h-5zM17 21h3c1.1 0 2-.9 2-2v-9h-5v11zm3-18H5c-1.1 0-2 .9-2 2v3h19V5c0-1.1-.9-2-2-2zM3 19c0 1.1.9 2 2 2h3V10H3v9z',
);
export const ICON_MORE = icon(
  'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
);
export const ICON_DOWNLOAD = icon('M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z');
