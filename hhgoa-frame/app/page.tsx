"use client";

import { useCallback, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import UploadZone from "@/components/UploadZone";
import FrameEditor from "@/components/FrameEditor";
import ResultActions from "@/components/ResultActions";
import Footer from "@/components/Footer";
import { ImageLoadError, loadImageFromBlob, prepareImageFile } from "@/lib/image";
import { randomBuilderNumber } from "@/lib/drawFrame";

export default function Page() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [builderNumber, setBuilderNumber] = useState("0001");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const blob = await prepareImageFile(file);
      const img = await loadImageFromBlob(blob);
      setBuilderNumber(randomBuilderNumber());
      setImage(img);
    } catch (err) {
      const message =
        err instanceof ImageLoadError
          ? err.friendlyMessage
          : "Something went wrong reading that photo. Try a different one.";
      setError(message);
    } finally {
      setBusy(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setImage(null);
    setCanvas(null);
    setError(null);
  }, []);

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-3xl flex-col">
      <Header />

      {!image ? (
        <>
          <Hero />
          <section className="px-5 pb-16 sm:px-8">
            <div className="mx-auto max-w-md">
              <UploadZone onFile={handleFile} busy={busy} error={error} />
            </div>
          </section>
        </>
      ) : (
        <section className="animate-rise px-5 pb-16 pt-6 sm:px-8">
          <h2 className="mb-1 text-center font-display text-2xl font-bold text-hh-cream sm:text-3xl">
            Your HH Goa frame
          </h2>
          <p className="mb-6 text-center text-xs text-hh-cream/55 sm:text-sm">
            Pinch the slider to zoom, drag the photo to reposition
          </p>
          <FrameEditor image={image} builderNumber={builderNumber} onCanvasReady={setCanvas} />
          <ResultActions canvas={canvas} onReset={handleReset} />
        </section>
      )}

      <Footer />
    </main>
  );
}
