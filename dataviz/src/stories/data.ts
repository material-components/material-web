// Sample data in carbon's tabular format.
import type {DataRow} from '../internal/types.js';

export const quarterly: DataRow[] = [
  {group: 'Revenue', key: 'Q1', value: 65000},
  {group: 'Revenue', key: 'Q2', value: 29123},
  {group: 'Revenue', key: 'Q3', value: 35213},
  {group: 'Revenue', key: 'Q4', value: 51213},
  {group: 'Revenue', key: 'Q5', value: 16932},
];

const regions = ['North', 'South', 'East', 'West'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const seed = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

export const byRegion: DataRow[] = regions.flatMap((g, gi) =>
  months.map((key, i) => ({group: g, key, value: Math.round(8000 + seed(gi * 10 + i) * 22000)})),
);

export const withNegatives: DataRow[] = [
  {group: 'Net change', key: 'Mon', value: 1200},
  {group: 'Net change', key: 'Tue', value: -800},
  {group: 'Net change', key: 'Wed', value: 2400},
  {group: 'Net change', key: 'Thu', value: -1500},
  {group: 'Net change', key: 'Fri', value: 600},
];

const day = (d: number) => new Date(2026, 0, 1 + d * 7);
export const timeSeries: DataRow[] = ['Product A', 'Product B', 'Product C'].flatMap((g, gi) =>
  Array.from({length: 16}, (_, i) => ({
    group: g, date: day(i),
    value: Math.round(20000 + gi * 9000 + Math.sin(i / 2 + gi) * 8000 + seed(gi * 50 + i) * 4000),
  })),
);

export const histogramData: DataRow[] = ['Team A', 'Team B'].flatMap((g, gi) =>
  Array.from({length: 160}, (_, i) => {
    // Sum of uniforms ≈ normal distribution.
    const v = [0, 1, 2, 3].reduce((s, k) => s + seed(gi * 1000 + i * 4 + k), 0);
    return {group: g, value: Math.round(18 + gi * 8 + v * 9)};
  }),
);

export const scatterData: DataRow[] = ['Dataset 1', 'Dataset 2', 'Dataset 3'].flatMap((g, gi) =>
  Array.from({length: 18}, (_, i) => ({
    group: g, date: day(i),
    value: Math.round(10000 + gi * 12000 + seed(gi * 70 + i) * 14000),
  })),
);

export const bubbleData: DataRow[] = ['North', 'South', 'East'].flatMap((g, gi) =>
  Array.from({length: 7}, (_, i) => ({
    group: g,
    sales: Math.round(20000 + seed(gi * 30 + i) * 60000),
    profit: Math.round(2000 + seed(gi * 31 + i + 5) * 18000),
    surplus: Math.round(100 + seed(gi * 32 + i + 9) * 900),
  })),
);

export const shares: DataRow[] = [
  {group: 'Search', value: 42000},
  {group: 'Direct', value: 23500},
  {group: 'Social', value: 18200},
  {group: 'Referral', value: 9100},
  {group: 'Email', value: 5400},
];
