"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { CANVAS_SIZE, drawHHGoaFrame, FrameMode, PhotoTransform } from "@/lib/drawFrame";
import { useResolvedFonts } from "@/hooks/useResolvedFonts";

interface FrameEditorProps {
  image: HTMLImageElement;
  builderNumber: string;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.6;

export default function FrameEditor({ image, builderNumber, onCanvasReady }: FrameEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { fonts, fontsReady } = useResolvedFonts();

  const [mode, setMode] = useState<FrameMode>("frame");
  const [name, setName] = useState("");
  const [stack, setStack] = useState("");
  const [transform, setTransform] = useState<PhotoTransform>({ scale: 1, offsetX: 0, offsetY: 0 });

  const dragState = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fontsReady) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawHHGoaFrame(ctx, {
      image,
      transform,
      size: CANVAS_SIZE,
      builderNumber,
      mode,
      name: name.trim() || undefined,
      stack: stack.trim() || undefined,
      fonts,
    });
    onCanvasReady(canvas);
  }, [image, transform, builderNumber, mode, name, stack, fonts, fontsReady, onCanvasReady]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  function clampOffset(t: PhotoTransform): PhotoTransform {
    const baseScale = Math.max(CANVAS_SIZE / image.width, CANVAS_SIZE / image.height);
    const scale = baseScale * t.scale;
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const maxOffsetX = Math.max(0, (drawW - CANVAS_SIZE) / 2);
    const maxOffsetY = Math.max(0, (drawH - CANVAS_SIZE) / 2);
    return {
      scale: t.scale,
      offsetX: Math.min(maxOffsetX, Math.max(-maxOffsetX, t.offsetX)),
      offsetY: Math.min(maxOffsetY, Math.max(-maxOffsetY, t.offsetY)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: transform.offsetX,
      origY: transform.offsetY,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragState.current.dragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleFactor = CANVAS_SIZE / rect.width;
    const dx = (e.clientX - dragState.current.startX) * scaleFactor;
    const dy = (e.clientY - dragState.current.startY) * scaleFactor;
    setTransform((prev) =>
      clampOffset({ ...prev, offsetX: dragState.current.origX + dx, offsetY: dragState.current.origY + dy })
    );
  }

  function handlePointerUp() {
    dragState.current.dragging = false;
  }

  function handleZoom(value: number) {
    setTransform((prev) => clampOffset({ ...prev, scale: value }));
  }

  return (
    <div className="w-full">
      <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-[28px] shadow-[0_20px_60px_rgba(6,47,32,0.55)] ring-1 ring-hh-cream/15">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="block w-full touch-none select-none [cursor:grab] active:[cursor:grabbing]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          role="img"
          aria-label="Live preview of your HH Goa 2026 framed photo — drag to reposition"
        />
        {!fontsReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-hh-green-deep/70">
            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-hh-cream/30 border-t-hh-yellow" />
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-hh-cream/55">Drag the photo to reposition it</p>

      {/* Zoom */}
      <div className="mx-auto mt-5 flex max-w-[420px] items-center gap-3">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-hh-cream/60" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={transform.scale}
          onChange={(e) => handleZoom(parseFloat(e.target.value))}
          className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-hh-cream/20 accent-hh-yellow"
          aria-label="Zoom photo"
        />
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0 text-hh-cream/60" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Format toggle */}
      <div className="mx-auto mt-6 flex max-w-[420px] gap-2 rounded-full bg-hh-cream/[0.06] p-1">
        {(["frame", "id"] as FrameMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={[
              "flex-1 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wide transition-colors",
              mode === m ? "bg-hh-yellow text-hh-ink" : "text-hh-cream/70 hover:text-hh-cream",
            ].join(" ")}
            aria-pressed={mode === m}
          >
            {m === "frame" ? "PFP Frame" : "Builder ID"}
          </button>
        ))}
      </div>

      {mode === "id" && (
        <div className="mx-auto mt-4 flex max-w-[420px] flex-col gap-3">
          <div>
            <label htmlFor="builder-name" className="mb-1 block text-xs font-bold uppercase tracking-wide text-hh-cream/60">
              Name
            </label>
            <input
              id="builder-name"
              type="text"
              maxLength={28}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shivam Yadav"
              className="w-full rounded-xl border border-hh-cream/25 bg-hh-cream/[0.06] px-4 py-3 text-sm text-hh-cream placeholder:text-hh-cream/35 focus:border-hh-yellow"
            />
          </div>
          <div>
            <label htmlFor="builder-stack" className="mb-1 block text-xs font-bold uppercase tracking-wide text-hh-cream/60">
              Stack / role
            </label>
            <input
              id="builder-stack"
              type="text"
              maxLength={32}
              value={stack}
              onChange={(e) => setStack(e.target.value)}
              placeholder="e.g. Full-stack · MERN + Next.js"
              className="w-full rounded-xl border border-hh-cream/25 bg-hh-cream/[0.06] px-4 py-3 text-sm text-hh-cream placeholder:text-hh-cream/35 focus:border-hh-yellow"
            />
          </div>
        </div>
      )}
    </div>
  );
}
