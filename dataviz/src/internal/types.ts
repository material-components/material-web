/** Carbon-compatible tabular data row. */
export interface DataRow {
  group?: string;
  key?: string | number;
  date?: Date | string | number;
  value?: number | null;
  [k: string]: unknown;
}

export type ScaleType = 'labels' | 'linear' | 'time';

export interface AxisOptions {
  /** Data field this axis reads (carbon `mapsTo`). */
  mapsTo?: string;
  scaleType?: ScaleType;
  title?: string;
  /** Fixed domain for linear axes. */
  domain?: [number, number];
  /** Linear axes include 0 by default for bars; set false to fit data. */
  includeZero?: boolean;
  ticks?: {formatter?: (value: unknown) => string};
}

export interface ThresholdOptions {
  value: number;
  label?: string;
  /** Token or colour; defaults to the threshold token (md.sys.color.error). */
  color?: string;
}

export interface ChartOptions {
  title?: string;
  /** Plot height in px (default 320). */
  height?: number | string;
  legend?: {enabled?: boolean; position?: 'top' | 'bottom'};
  tooltip?: {enabled?: boolean; valueFormatter?: (value: number, label?: string) => string};
  toolbar?: {enabled?: boolean};
  axes?: {left?: AxisOptions; bottom?: AxisOptions};
  /** Map group name -> CSS colour (use tokens to stay themeable). */
  color?: {scale?: Record<string, string>};
  data?: {loading?: boolean};
  grid?: {enabled?: boolean};
  thresholds?: ThresholdOptions[];
  animations?: boolean;
  /** Accessible description; defaults to an auto-generated summary. */
  ariaLabel?: string;
  [k: string]: unknown;
}

/** One tooltip line. */
export interface TooltipItem {
  label: string;
  value: string;
  color?: string;
}

/**
 * A point of interest: what a mouse hover or keyboard arrow step can land on.
 * Coordinates are relative to the SVG.
 */
export interface Poi {
  x: number;
  y: number;
  title?: string;
  items: TooltipItem[];
  /** Highlight this group (dim the others). */
  group?: string;
  /** Highlight this domain key (axis hover mode). */
  key?: string;
  /** Accessible announcement. */
  label: string;
}
