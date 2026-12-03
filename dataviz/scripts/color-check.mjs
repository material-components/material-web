// Colour checks shared by the palette generator and the Storybook theming page.

const srgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export function luminance(hex) {
  const [r, g, b] = srgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio. */
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Machado et al. (2009) severity-1.0 matrices (applied in gamma space; an approximation). */
export const CVD = {
  normal: null,
  deuteranopia: [[0.367, 0.861, -0.228], [0.28, 0.673, 0.047], [-0.012, 0.043, 0.969]],
  protanopia: [[0.152, 1.053, -0.205], [0.115, 0.786, 0.099], [-0.004, -0.048, 1.052]],
};

function simulate(hex, m) {
  const c = srgb(hex);
  return m ? m.map((r) => Math.min(1, Math.max(0, r[0] * c[0] + r[1] * c[1] + r[2] * c[2]))) : c;
}

function lab(c) {
  const [r, g, b] = c.map(lin);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** CIE76 ΔE between two hex colours, optionally under a CVD simulation. */
export function deltaE(a, b, mode = 'normal') {
  const m = CVD[mode];
  const p = lab(simulate(a, m)), q = lab(simulate(b, m));
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

/**
 * Closest pair of colours for each vision mode.
 * @param {{name: string, hex: string}[]} colors
 * @returns {{mode: string, deltaE: number, a: string, b: string}[]}
 */
export function closestPairs(colors) {
  return Object.keys(CVD).map((mode) => {
    let best = {mode, deltaE: Infinity, a: '', b: ''};
    for (let i = 0; i < colors.length; i++)
      for (let j = i + 1; j < colors.length; j++) {
        const d = deltaE(colors[i].hex, colors[j].hex, mode);
        if (d < best.deltaE) best = {mode, deltaE: d, a: colors[i].name, b: colors[j].name};
      }
    return best;
  });
}
