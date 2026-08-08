export const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25MB — generous for phone photos

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/heic", "image/heif"];

export class ImageLoadError extends Error {
  friendlyMessage: string;
  constructor(friendlyMessage: string) {
    super(friendlyMessage);
    this.friendlyMessage = friendlyMessage;
  }
}

function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    name.endsWith(".heic") ||
    name.endsWith(".heif")
  );
}

function isAcceptedType(file: File): boolean {
  if (isHeicFile(file)) return true;
  if (ACCEPTED_TYPES.includes(file.type)) return true;
  // Some browsers report empty type for valid images — fall back to extension check.
  const name = file.name.toLowerCase();
  return [".jpg", ".jpeg", ".png"].some((ext) => name.endsWith(ext));
}

/** Validates the incoming file and returns a browser-renderable blob (converting HEIC → JPEG). */
export async function prepareImageFile(file: File): Promise<Blob> {
  if (!isAcceptedType(file)) {
    throw new ImageLoadError("This file type isn't supported. Try a JPG, PNG, or a photo from your iPhone.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ImageLoadError("That photo is too large. Try one under 25MB.");
  }

  if (isHeicFile(file)) {
    try {
      const heic2any = (await import("heic2any")).default;
      const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
      return Array.isArray(converted) ? converted[0] : converted;
    } catch (err) {
      throw new ImageLoadError(
        "We couldn't read this iPhone photo. Try taking a screenshot of it and uploading that instead."
      );
    }
  }

  return file;
}

export function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageLoadError("This photo looks corrupted. Try a different one."));
    };
    img.src = url;
  });
}
