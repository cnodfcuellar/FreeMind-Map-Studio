/**
 * Parses #rgb, #rrggbb, #rrggbbaa or rgb(r,g,b) into normalized RGB [0..1] channels.
 */
export function parseColorToRgb(color: string): [number, number, number] | null {
  const value = color.trim().toLowerCase();
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    if (/^[0-9a-f]{3}$/.test(hex)) {
      return [
        parseInt(hex[0] + hex[0], 16) / 255,
        parseInt(hex[1] + hex[1], 16) / 255,
        parseInt(hex[2] + hex[2], 16) / 255,
      ];
    }
    if (/^[0-9a-f]{6}$/.test(hex) || /^[0-9a-f]{8}$/.test(hex)) {
      return [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
      ];
    }
    return null;
  }
  const rgbMatch = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    return [
      Math.min(255, Number(rgbMatch[1])) / 255,
      Math.min(255, Number(rgbMatch[2])) / 255,
      Math.min(255, Number(rgbMatch[3])) / 255,
    ];
  }
  return null;
}

/**
 * Computes WCAG relative luminance [0..1] for a supported CSS color string.
 */
export function getRelativeLuminance(color: string): number | null {
  const rgb = parseColorToRgb(color);
  if (!rgb) return null;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
}

/**
 * Intelligent contrast resolver: uses WCAG relative luminance so pastel/light
 * colors never wash out on light surfaces, and dark colors never vanish on dark surfaces.
 */
export function getContrastSafeColor(
  customColor: string | undefined,
  isLightSurface: boolean,
  defaultLightBgText: string,
  defaultDarkBgText: string
): string {
  if (!customColor) {
    return isLightSurface ? defaultLightBgText : defaultDarkBgText;
  }
  const luminance = getRelativeLuminance(customColor);
  if (luminance === null) {
    return isLightSurface ? defaultLightBgText : defaultDarkBgText;
  }

  if (isLightSurface) {
    // Reject light/pastel tints (e.g. #dbeafe, #bfdbfe, #e2e8f0, #ffffff) on light surfaces
    if (luminance > 0.52) return defaultLightBgText;
    return customColor;
  }
  // Reject dark shades on dark surfaces (e.g. #0f172a, #1e293b, #1d4ed8, #065f46)
  if (luminance < 0.22) return defaultDarkBgText;
  return customColor;
}
