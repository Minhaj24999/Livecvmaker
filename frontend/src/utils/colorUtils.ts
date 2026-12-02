export function isValidHex(color: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test((color || "").trim());
}

export function normalizeHex(hex: string, fallback = "#2563eb"): string {
  const cleaned = (hex || "").trim();
  if (!isValidHex(cleaned)) return fallback;
  if (cleaned.length === 4) {
    return (
      "#" +
      cleaned[1] +
      cleaned[1] +
      cleaned[2] +
      cleaned[2] +
      cleaned[3] +
      cleaned[3]
    ).toLowerCase();
  }
  return cleaned.toLowerCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const full = normalizeHex(hex);
  return {
    r: parseInt(full.slice(1, 3), 16),
    g: parseInt(full.slice(3, 5), 16),
    b: parseInt(full.slice(5, 7), 16),
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

export function darkenHex(hex: string, amount = 0.22): string {
  const { r, g, b } = hexToRgb(hex);
  const factor = Math.max(0, Math.min(1, 1 - amount));
  const toHex = (n: number) =>
    Math.round(n * factor)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function lightenHex(hex: string, amount = 0.88): string {
  const { r, g, b } = hexToRgb(hex);
  const factor = Math.max(0, Math.min(1, amount));
  const toHex = (n: number) =>
    Math.round(n + (255 - n) * factor)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function getContrastText(hex: string): "#ffffff" | "#0f172a" {
  return getLuminance(hex) > 0.64 ? "#0f172a" : "#ffffff";
}

export function getReadableAccentOnWhite(hex: string): string {
  const full = normalizeHex(hex);
  const lum = getLuminance(full);
  if (lum <= 0.58) return full;
  const { r, g, b } = hexToRgb(full);
  const factor = Math.max(0.25, Math.min(0.85, 0.42 / lum));
  const toHex = (n: number) =>
    Math.round(n * factor)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getReadableAccentOnDark(hex: string): string {
  const full = normalizeHex(hex);
  const lum = getLuminance(full);
  return lum < 0.42 ? lightenHex(full, 0.58) : full;
}

export function getInitials(fullName: string): string {
  const parts = (fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "CV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
