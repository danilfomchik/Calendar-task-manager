// OKLCH (lightness, chroma, hue in degrees) for the custom colour's strips: a colour as a hue and a lightness that can
// be moved one at a time, and back to the `#rrggbb` a calendar stores. Lightness is 0..1 as in OKLab.
import {hexToOklab} from './colorDistance';

export type TOklch = {l: number; c: number; h: number};

export const hexToOklch = (hex: string): TOklch | null => {
  const lab = hexToOklab(hex);
  if (!lab) return null;

  const [l, a, b] = lab;
  const h = (Math.atan2(b, a) * 180) / Math.PI;

  return {l, c: Math.hypot(a, b), h: h < 0 ? h + 360 : h};
};

// OKLab → linear sRGB (Björn Ottosson's inverse matrices)
const oklchToLinearRgb = ({l, c, h}: TOklch): [number, number, number] => {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);

  const l3 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
};

const GAMUT_EPSILON = 0.0005;

const isInGamut = (rgb: [number, number, number]) =>
  rgb.every(channel => channel >= -GAMUT_EPSILON && channel <= 1 + GAMUT_EPSILON);

const toGamma = (channel: number) => {
  const c = Math.min(1, Math.max(0, channel));
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
};

// The colour as `#rrggbb`. A colour the screen can't show keeps its lightness and hue and loses chroma until it can, so
// a strip never jumps in lightness where the gamut runs out.
export const oklchToHex = (color: TOklch): string => {
  let rgb = oklchToLinearRgb(color);

  if (!isInGamut(rgb)) {
    let low = 0;
    let high = color.c;

    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2;

      if (isInGamut(oklchToLinearRgb({...color, c: mid}))) low = mid;
      else high = mid;
    }

    rgb = oklchToLinearRgb({...color, c: low});
  }

  return `#${rgb
    .map(channel =>
      Math.round(toGamma(channel) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};
