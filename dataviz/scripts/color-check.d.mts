export function luminance(hex: string): number;
export function contrast(a: string, b: string): number;
export const CVD: Record<'normal' | 'deuteranopia' | 'protanopia', number[][] | null>;
export function deltaE(a: string, b: string, mode?: 'normal' | 'deuteranopia' | 'protanopia'): number;
export function closestPairs(colors: {name: string; hex: string}[]): {mode: string; deltaE: number; a: string; b: string}[];
