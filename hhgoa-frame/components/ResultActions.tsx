"use client";

import { useState } from "react";

interface ResultActionsProps {
  canvas: HTMLCanvasElement | null;
  onReset: () => void;
}

const SHARE_TEXT =
  "Framed up for HH Goa 2026 🌴⚡\nReady to build, ship and vibe in Goa.\n#FrameInGoa";

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png", 1));
}

export default function ResultActions({ canvas, onReset }: ResultActionsProps) {
  const [downloading, setDownloading] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  async function handleDownload() {
    if (!canvas) return;
    setDownloading(true);
    try {
      const blob = await canvasToBlob(canvas);
      if (!blob) throw new Error("no blob");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "HHGoa2026-Frame.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setHint("Couldn't save the image — try again or take a screenshot instead.");
    } finally {
      setDownloading(false);
    }
  }

  async function handleShare() {
    if (!canvas) return;

    // Best-effort native share with the actual image file (works on most mobile browsers).
    try {
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
        share?: (data: { files: File[]; text: string }) => Promise<void>;
      };
      const blob = await canvasToBlob(canvas);
      if (blob && nav.canShare && nav.share) {
        const file = new File([blob], "HHGoa2026-Frame.png", { type: "image/png" });
        if (nav.canShare({ files: [file] })) {
          await nav.share({ files: [file], text: SHARE_TEXT });
          return;
        }
      }
    } catch {
      // fall through to the X web-intent flow below
    }

    // X's web intent can't accept an attached file directly — download the
    // image first, then open the composer with the caption pre-filled.
    await handleDownload();
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}`;
    window.open(intentUrl, "_blank", "noopener,noreferrer");
    setHint("Image downloaded — attach it in the X window that just opened, then post 🌴");
  }

  return (
    <div className="mx-auto mt-7 flex max-w-[420px] flex-col gap-3">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!canvas || downloading}
          className="flex-1 rounded-2xl bg-hh-yellow px-5 py-4 text-sm font-bold uppercase tracking-wide text-hh-ink shadow-[0_6px_0_0_#B89A0E] transition-transform active:translate-y-[3px] active:shadow-[0_2px_0_0_#B89A0E] disabled:opacity-50"
        >
          {downloading ? "Saving…" : "Download"}
        </button>
        <button
          type="button"
          onClick={handleShare}
          disabled={!canvas}
          className="flex-1 rounded-2xl bg-hh-pink px-5 py-4 text-sm font-bold uppercase tracking-wide text-hh-cream shadow-[0_6px_0_0_#8C0C44] transition-transform active:translate-y-[3px] active:shadow-[0_2px_0_0_#8C0C44] disabled:opacity-50"
        >
          Share to X
        </button>
      </div>

      {hint && (
        <p role="status" className="rounded-xl border border-hh-yellow/40 bg-hh-yellow/10 px-4 py-3 text-center text-xs text-hh-cream">
          {hint}
        </p>
      )}

      <button
        type="button"
        onClick={onReset}
        className="mx-auto mt-1 text-xs font-bold uppercase tracking-wide text-hh-cream/60 underline-offset-4 hover:text-hh-cream hover:underline"
      >
        Create another
      </button>
    </div>
  );
}
