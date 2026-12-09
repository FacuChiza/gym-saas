/** Texto blanco o negro según el contraste con el color de marca (luminancia WCAG). */
export function readableOn(hex: string): "#ffffff" | "#0a0a0a" {
  const channel = (i: number) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return l > 0.179 ? "#0a0a0a" : "#ffffff";
}

export function brandStyle(hex: string): React.CSSProperties {
  return {
    "--brand": hex,
    "--brand-fg": readableOn(hex),
  } as React.CSSProperties;
}

/** Oscurece un color hacia negro en `percent` (0 a 100), en sRGB. */
export function darken(hex: string, percent: number): string {
  const f = 1 - percent / 100;
  const ch = (i: number) =>
    Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * f)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(1)}${ch(3)}${ch(5)}`;
}
