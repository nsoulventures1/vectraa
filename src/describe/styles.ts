import { DEFAULT_OPTIONS } from '../vector/presets';
import type { VectorPreset } from '../vector/types';

export const DESCRIBE_STYLES = ['logo', 'icon', 'stamp', 'line-art'] as const;

export type DescribeStyle = (typeof DESCRIBE_STYLES)[number];

export const DESCRIBE_STYLE_LABEL: Record<DescribeStyle, string> = {
  logo: 'Logo',
  icon: 'Icon',
  stamp: 'Stamp',
  'line-art': 'Line art',
};

/**
 * Style chips map onto the tracers the converter already uses.
 * Stamp stays on the logo tracer because that path can rebuild a round seal.
 * Logo and icon use the illustration tracer: the logo tracer thinned antennae,
 * wing veins, and other narrow strokes. Line art uses the binary tracer.
 */
export function traceSettingsForStyle(style: DescribeStyle): {
  preset: VectorPreset;
  detail: number;
  smoothing: number;
  colors: number;
  logoRescue: false;
  keepEnclosedWhite: true;
} {
  const preset: VectorPreset = style === 'line-art' ? 'line-art' : style === 'stamp' ? 'logo' : 'illustration';
  const defaults = DEFAULT_OPTIONS[preset];
  const colors = style === 'line-art' ? 2 : style === 'stamp' ? 6 : style === 'logo' ? 10 : 6;
  return {
    preset,
    detail: style === 'icon' ? 82 : style === 'logo' ? 90 : defaults.detail,
    smoothing: style === 'icon' ? 28 : style === 'logo' ? 18 : defaults.smoothing,
    colors,
    logoRescue: false,
    keepEnclosedWhite: true,
  };
}

export function isDescribeStyle(value: unknown): value is DescribeStyle {
  return typeof value === 'string' && (DESCRIBE_STYLES as readonly string[]).includes(value);
}
