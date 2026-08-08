// HH Goa 2026 — frame compositor
// Pure canvas drawing logic. No DOM/React here so it can run in a worker later if needed.

export const CANVAS_SIZE = 1080;

export const HH = {
  green: "#0B4D34",
  greenDeep: "#062F20",
  greenMid: "#146B47",
  yellow: "#F5CB1B",
  yellowSoft: "#FBE28A",
  pink: "#EC1876",
  pinkDeep: "#B60F58",
  cream: "#F7F3E8",
  ink: "#08150F",
};

export interface PhotoTransform {
  /** 1 = tight cover fit, >1 zooms in */
  scale: number;
  /** pan offset in canvas px, clamped by the caller */
  offsetX: number;
  offsetY: number;
}

export type FrameMode = "frame" | "id";

export interface FontFamilies {
  display: string; // resolved font-family stack for Fraunces
  mono: string; // resolved font-family stack for Space Mono
  sticker: string; // resolved font-family stack for Mukta (Devanagari)
}

export interface DrawOptions {
  image: HTMLImageElement;
  transform: PhotoTransform;
  size?: number;
  builderNumber: string;
  mode: FrameMode;
  name?: string;
  stack?: string;
  fonts: FontFamilies;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Simple procedural palm silhouette: a curved trunk + 5 fronds, drawn with quadratic curves. */
function drawPalm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flip: boolean,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  // trunk
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-6, -40, 4, -78);
  ctx.lineTo(14, -76);
  ctx.quadraticCurveTo(6, -40, 12, 0);
  ctx.closePath();
  ctx.fill();

  // fronds — 5 leaves fanning from the crown
  const crownX = 8;
  const crownY = -78;
  const frondAngles = [-70, -35, -5, 25, 55];
  frondAngles.forEach((deg) => {
    const rad = (deg * Math.PI) / 180;
    const len = 58;
    const spread = 16;
    const tipX = crownX + Math.cos(rad) * len;
    const tipY = crownY + Math.sin(rad) * len - 10;
    const ctrl1X = crownX + Math.cos(rad - 0.25) * len * 0.55 - spread * 0.2;
    const ctrl1Y = crownY + Math.sin(rad - 0.25) * len * 0.55;
    const ctrl2X = crownX + Math.cos(rad + 0.25) * len * 0.55 + spread * 0.2;
    const ctrl2Y = crownY + Math.sin(rad + 0.25) * len * 0.55;

    ctx.beginPath();
    ctx.moveTo(crownX, crownY);
    ctx.quadraticCurveTo(ctrl1X, ctrl1Y, tipX, tipY);
    ctx.quadraticCurveTo(ctrl2X, ctrl2Y, crownX, crownY);
    ctx.closePath();
    ctx.fill();
  });

  ctx.restore();
}

function drawDashedRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
  lineWidth: number,
  dash: number[]
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.setLineDash(dash);
  ctx.lineDashOffset = 0;
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

/** Draws the user photo covering the full canvas, respecting user pan/zoom. */
function drawPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  size: number,
  transform: PhotoTransform
) {
  const baseScale = Math.max(size / img.width, size / img.height);
  const scale = baseScale * transform.scale;
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const cx = size / 2 - drawW / 2 + transform.offsetX;
  const cy = size / 2 - drawH / 2 + transform.offsetY;

  ctx.save();
  roundRectPath(ctx, 0, 0, size, size, 0);
  ctx.clip();
  ctx.drawImage(img, cx, cy, drawW, drawH);
  ctx.restore();
}

function drawPinkBadge(
  ctx: CanvasRenderingContext2D,
  size: number,
  centerX: number,
  centerY: number,
  label: string,
  angleDeg: number,
  fontFamily: string
) {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((angleDeg * Math.PI) / 180);

  ctx.font = `800 ${Math.round(size * 0.072)}px ${fontFamily}, sans-serif`;
  const paddingX = size * 0.045;
  const paddingY = size * 0.028;
  const textW = ctx.measureText(label).width;
  const boxW = textW + paddingX * 2;
  const boxH = size * 0.072 + paddingY * 2;

  // drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(6, 47, 32, 0.45)";
  ctx.shadowBlur = size * 0.02;
  ctx.shadowOffsetY = size * 0.008;
  roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, boxH * 0.32);
  ctx.fillStyle = HH.pink;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, boxH * 0.32);
  ctx.lineWidth = size * 0.006;
  ctx.strokeStyle = HH.cream;
  ctx.stroke();

  ctx.fillStyle = HH.cream;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 0, boxH * 0.03);

  ctx.restore();
}

export function drawHHGoaFrame(
  ctx: CanvasRenderingContext2D,
  opts: DrawOptions
) {
  const size = opts.size ?? CANVAS_SIZE;
  ctx.clearRect(0, 0, size, size);

  // 1. base fill (visible if photo has transparency, e.g. PNG)
  ctx.fillStyle = HH.greenDeep;
  ctx.fillRect(0, 0, size, size);

  // 2. photo, full bleed, user-controlled crop
  drawPhoto(ctx, opts.image, size, opts.transform);

  // 3. bottom gradient for legibility
  const bandH = size * 0.34;
  const grad = ctx.createLinearGradient(0, size - bandH, 0, size);
  grad.addColorStop(0, "rgba(6,47,32,0)");
  grad.addColorStop(0.45, "rgba(6,47,32,0.72)");
  grad.addColorStop(1, "rgba(6,47,32,0.94)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, size - bandH, size, bandH);

  // top gradient — helps badge legibility over bright photos
  const topGrad = ctx.createLinearGradient(0, 0, 0, size * 0.22);
  topGrad.addColorStop(0, "rgba(6,47,32,0.55)");
  topGrad.addColorStop(1, "rgba(6,47,32,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, size * 0.22);

  // 4. palm accents sitting on the bottom band
  const palmScale = size / 1080;
  drawPalm(ctx, size * 0.07, size - size * 0.015, palmScale, false, HH.ink, 0.4);
  drawPalm(ctx, size - size * 0.07, size - size * 0.015, palmScale, true, HH.ink, 0.4);

  // 5. top-left eyebrow chip — "HH GOA 2026"
  ctx.save();
  ctx.font = `700 ${Math.round(size * 0.03)}px ${opts.fonts.mono}, monospace`;
  const chip = "HH GOA · 2026";
  const chipPadX = size * 0.022;
  const chipW = ctx.measureText(chip).width + chipPadX * 2;
  const chipH = size * 0.052;
  const chipX = size * 0.06;
  const chipY = size * 0.055;
  roundRectPath(ctx, chipX, chipY, chipW, chipH, chipH / 2);
  ctx.fillStyle = "rgba(8,21,15,0.55)";
  ctx.fill();
  ctx.lineWidth = size * 0.003;
  ctx.strokeStyle = "rgba(247,243,232,0.7)";
  ctx.stroke();
  ctx.fillStyle = HH.yellowSoft;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(chip, chipX + chipPadX, chipY + chipH / 2 + size * 0.002);
  ctx.restore();

  // 5b. "2:47 PM STUDIO" wordmark — top-right, mirrors the official site header
  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  const studioX = size * 0.94;
  const studioY = size * 0.082;
  ctx.font = `900 ${Math.round(size * 0.036)}px ${opts.fonts.display}, serif`;
  ctx.fillStyle = HH.yellow;
  ctx.shadowColor = "rgba(8,21,15,0.5)";
  ctx.shadowBlur = size * 0.006;
  ctx.fillText("2:47 PM", studioX, studioY);
  ctx.shadowBlur = 0;
  ctx.font = `700 ${Math.round(size * 0.017)}px ${opts.fonts.mono}, monospace`;
  ctx.fillStyle = "rgba(247,243,232,0.85)";
  ctx.fillText("STUDIO", studioX, studioY + size * 0.024);
  ctx.restore();

  // 6. pink Devanagari sticker badge — signature element
  drawPinkBadge(ctx, size, size * 0.78, size * 0.14, "गोवा", -8, opts.fonts.sticker);

  // 7. bottom band text content
  ctx.save();
  ctx.textAlign = "left";

  let cursorY = size - bandH + size * 0.075;

  if (opts.mode === "id" && (opts.name || opts.stack)) {
    if (opts.name) {
      ctx.font = `700 ${Math.round(size * 0.052)}px ${opts.fonts.display}, serif`;
      ctx.fillStyle = HH.cream;
      ctx.fillText(opts.name.toUpperCase(), size * 0.075, cursorY);
      cursorY += size * 0.052;
    }
    if (opts.stack) {
      ctx.font = `400 ${Math.round(size * 0.026)}px ${opts.fonts.mono}, monospace`;
      ctx.fillStyle = HH.yellowSoft;
      ctx.fillText(`// ${opts.stack}`, size * 0.075, cursorY + size * 0.01);
      cursorY += size * 0.05;
    }
    cursorY += size * 0.02;
  }

  // "HACKER HOUSE" wordmark, condensed for the band
  ctx.font = `900 ${Math.round(size * 0.082)}px ${opts.fonts.display}, serif`;
  ctx.fillStyle = HH.yellow;
  ctx.fillText("HACKER HOUSE", size * 0.075, cursorY + size * 0.055);
  cursorY += size * 0.09;

  // dateline
  ctx.font = `400 ${Math.round(size * 0.023)}px ${opts.fonts.mono}, monospace`;
  ctx.fillStyle = "rgba(247,243,232,0.88)";
  ctx.fillText("GOA, INDIA  ·  28–31 OCT 2026", size * 0.075, cursorY + size * 0.028);

  // hashtag chip bottom-left
  const tagY = size - size * 0.075;
  ctx.font = `700 ${Math.round(size * 0.028)}px ${opts.fonts.mono}, monospace`;
  const tag = "#FrameInGoa";
  const tagPadX = size * 0.02;
  const tagW = ctx.measureText(tag).width + tagPadX * 2;
  const tagH = size * 0.046;
  roundRectPath(ctx, size * 0.075, tagY - tagH * 0.72, tagW, tagH, tagH / 2);
  ctx.fillStyle = HH.pink;
  ctx.fill();
  ctx.fillStyle = HH.cream;
  ctx.textBaseline = "middle";
  ctx.fillText(tag, size * 0.075 + tagPadX, tagY - tagH * 0.72 + tagH / 2 + size * 0.002);

  // builder number, bottom-right, ticket-stub style
  ctx.textAlign = "right";
  ctx.font = `700 ${Math.round(size * 0.024)}px ${opts.fonts.mono}, monospace`;
  ctx.fillStyle = HH.yellowSoft;
  ctx.fillText(`BUILDER № ${opts.builderNumber}`, size * 0.925, tagY - tagH * 0.72 + tagH / 2 + size * 0.008);

  ctx.restore();

  // 8. outer dashed ticket border
  const inset = size * 0.028;
  drawDashedRoundRect(
    ctx,
    inset,
    inset,
    size - inset * 2,
    size - inset * 2,
    size * 0.035,
    "rgba(247,243,232,0.85)",
    size * 0.005,
    [size * 0.016, size * 0.012]
  );

  // thin inner hairline for a "printed ticket" feel
  drawDashedRoundRect(
    ctx,
    inset + size * 0.008,
    inset + size * 0.008,
    size - (inset + size * 0.008) * 2,
    size - (inset + size * 0.008) * 2,
    size * 0.03,
    "rgba(247,243,232,0.25)",
    size * 0.0018,
    []
  );
}

export function randomBuilderNumber(): string {
  return String(Math.floor(1000 + Math.random() * 8999));
}
