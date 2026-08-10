// "use client";

// import { useCallback, useRef, useState } from "react";

// interface UploadZoneProps {
//   onFile: (file: File) => void;
//   busy: boolean;
//   error: string | null;
// }

// export default function UploadZone({ onFile, busy, error }: UploadZoneProps) {
//   const inputRef = useRef<HTMLInputElement>(null);
//   const [dragActive, setDragActive] = useState(false);

//   const handleFiles = useCallback(
//     (files: FileList | null) => {
//       if (!files || files.length === 0) return;
//       onFile(files[0]);
//     },
//     [onFile]
//   );

//   return (
//     <div className="w-full">
//       <label
//         htmlFor="photo-upload"
//         onDragOver={(e) => {
//           e.preventDefault();
//           setDragActive(true);
//         }}
//         onDragLeave={() => setDragActive(false)}
//         onDrop={(e) => {
//           e.preventDefault();
//           setDragActive(false);
//           handleFiles(e.dataTransfer.files);
//         }}
//         className={[
//           "group relative flex flex-col items-center justify-center gap-4",
//           "min-h-[260px] w-full cursor-pointer rounded-[28px] px-6 py-10 text-center",
//           "border-2 border-dashed transition-all duration-200",
//           dragActive
//             ? "border-hh-yellow bg-hh-yellow/10 scale-[1.01]"
//             : "border-hh-cream/35 bg-hh-cream/[0.04] hover:border-hh-yellow/70 hover:bg-hh-cream/[0.07]",
//         ].join(" ")}
//       >
//         <input
//           ref={inputRef}
//           id="photo-upload"
//           type="file"
//           accept="image/jpeg,image/jpg,image/png,image/heic,image/heif,.heic,.heif"
//           capture="user"
//           className="sr-only"
//           disabled={busy}
//           onChange={(e) => handleFiles(e.target.files)}
//           aria-describedby={error ? "upload-error" : undefined}
//         />

//         <div className="flex h-16 w-16 items-center justify-center rounded-full bg-hh-yellow text-hh-ink shadow-[0_8px_0_0_rgba(6,47,32,0.4)] transition-transform group-hover:-translate-y-0.5">
//           {busy ? (
//             <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-hh-ink/30 border-t-hh-ink" />
//           ) : (
//             <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
//               <path d="M12 16V4M12 4L7 9M12 4l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
//               <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
//             </svg>
//           )}
//         </div>

//         <div>
//           <p className="font-display text-xl font-bold text-hh-cream sm:text-2xl">
//             {busy ? "Reading your photo…" : "Upload your photo"}
//           </p>
//           <p className="mt-1 text-xs text-hh-cream/60 sm:text-sm">
//             Drop a file, or tap to choose from your camera roll — JPG, PNG or iPhone HEIC.
//           </p>
//         </div>

//         <span className="mt-1 inline-flex items-center rounded-full border border-hh-cream/30 px-4 py-2 text-xs font-bold uppercase tracking-wide text-hh-yellow">
//           Choose Photo
//         </span>
//       </label>

//       {error && (
//         <p
//           id="upload-error"
//           role="alert"
//           className="mt-3 rounded-xl border border-hh-pink/50 bg-hh-pink/10 px-4 py-3 text-sm text-hh-cream"
//         >
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }
"use client";

import { useCallback, useRef, useState } from "react";

interface UploadZoneProps {
  onFile: (file: File) => void;
  busy: boolean;
  error: string | null;
}

export default function UploadZone({ onFile, busy, error }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      onFile(files[0]);
    },
    [onFile]
  );

  return (
    <div className="w-full">
      <label
        htmlFor="photo-upload"
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={[
          "group relative flex flex-col items-center justify-center gap-4",
          "min-h-[260px] w-full cursor-pointer rounded-[28px] px-6 py-10 text-center",
          "border-2 border-dashed transition-all duration-200",
          dragActive
            ? "border-hh-yellow bg-hh-yellow/10 scale-[1.01]"
            : "border-hh-cream/35 bg-hh-cream/[0.04] hover:border-hh-yellow/70 hover:bg-hh-cream/[0.07]",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          id="photo-upload"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/heic,image/heif,.heic,.heif"
          className="sr-only"
          disabled={busy}
          onChange={(e) => handleFiles(e.target.files)}
          aria-describedby={error ? "upload-error" : undefined}
        />

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-hh-yellow text-hh-ink shadow-[0_8px_0_0_rgba(6,47,32,0.4)] transition-transform group-hover:-translate-y-0.5">
          {busy ? (
            <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-hh-ink/30 border-t-hh-ink" />
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 16V4M12 4L7 9M12 4l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>

        <div>
          <p className="font-display text-xl font-bold text-hh-cream sm:text-2xl">
            {busy ? "Reading your photo…" : "Upload your photo"}
          </p>
          <p className="mt-1 text-xs text-hh-cream/60 sm:text-sm">
            Drop a file, or tap to choose from your camera roll — JPG, PNG or iPhone HEIC.
          </p>
        </div>

        <span className="mt-1 inline-flex items-center rounded-full border border-hh-cream/30 px-4 py-2 text-xs font-bold uppercase tracking-wide text-hh-yellow">
          Choose Photo
        </span>
      </label>

      {error && (
        <p
          id="upload-error"
          role="alert"
          className="mt-3 rounded-xl border border-hh-pink/50 bg-hh-pink/10 px-4 py-3 text-sm text-hh-cream"
        >
          {error}
        </p>
      )}
    </div>
  );
}