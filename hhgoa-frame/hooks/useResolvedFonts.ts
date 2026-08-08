"use client";

import { useEffect, useState } from "react";
import type { FontFamilies } from "@/lib/drawFrame";

const FALLBACK: FontFamilies = {
  display: "Georgia",
  mono: "monospace",
  sticker: "sans-serif",
};

/**
 * Canvas's ctx.font cannot resolve `var(--font-x)` — it needs the literal
 * font-family list. next/font writes the *actual* generated family name into
 * the CSS custom property on <html>, so we read it once on the client and
 * also wait for the fonts to finish loading before the first draw.
 */
export function useResolvedFonts() {
  const [fonts, setFonts] = useState<FontFamilies>(FALLBACK);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = getComputedStyle(document.documentElement);
    const read = (varName: string, fallback: string) => {
      const value = root.getPropertyValue(varName).trim();
      return value.length > 0 ? value : fallback;
    };

    setFonts({
      display: read("--font-fraunces", FALLBACK.display),
      mono: read("--font-space-mono", FALLBACK.mono),
      sticker: read("--font-mukta", FALLBACK.sticker),
    });

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => setReady(true)).catch(() => setReady(true));
    } else {
      setReady(true);
    }
  }, []);

  return { fonts, fontsReady: ready };
}
