function PalmSilhouette({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 140 200"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path
        d="M62 200 C58 150 66 110 78 78"
        stroke="#08150F"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      {[
        [78, 78, 8, 10, "M78,78 C40,60 10,30 4,-6"],
        [78, 78, 8, 10, "M78,78 C50,40 55,4 40,-30"],
        [78, 78, 8, 10, "M78,78 C90,36 120,10 138,-14"],
        [78, 78, 8, 10, "M78,78 C100,50 138,42 168,20"],
        [78, 78, 8, 10, "M78,78 C60,44 78,6 66,-28"],
      ].map(([, , , , d], i) => (
        <path key={i} d={d as string} stroke="#08150F" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.5" />
      ))}
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-5 pb-10 pt-4 text-center sm:px-8">
      {/* sunburst backdrop */}
      <div
        className="pointer-events-none absolute left-1/2 top-[-140px] h-[420px] w-[420px] -translate-x-1/2 animate-sun-pulse opacity-70 sm:top-[-160px] sm:h-[520px] sm:w-[520px]"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(245,203,27,0.16) 0deg 4deg, transparent 4deg 14deg)",
          borderRadius: "9999px",
          maskImage: "radial-gradient(circle, black 40%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(circle, black 40%, transparent 72%)",
        }}
      />
      <PalmSilhouette className="pointer-events-none absolute -left-3 bottom-0 h-40 w-28 animate-sway opacity-40 sm:h-56 sm:w-40" />
      <PalmSilhouette flip className="pointer-events-none absolute -right-3 bottom-0 h-40 w-28 animate-sway opacity-40 [animation-delay:1.2s] sm:h-56 sm:w-40" />

      <div className="relative mx-auto max-w-lg animate-rise">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-hh-cream/25 bg-hh-cream/[0.06] px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-hh-yellow-soft">
          Shortlisting Task · #FrameInGoa
        </span>

        <h1 className="font-display text-[2.6rem] font-black italic leading-[0.95] text-hh-cream sm:text-6xl">
          Frame your
          <br />
          <span className="relative inline-block text-hh-yellow not-italic">
            builder energy.
            <span className="absolute -right-3 -top-6 rotate-[-8deg] animate-badge-pop rounded-full border-2 border-hh-cream bg-hh-pink px-3 py-1 font-sticker text-[0.85rem] font-extrabold not-italic text-hh-cream shadow-[0_6px_0_0_rgba(6,47,32,0.4)] sm:-right-6 sm:-top-8 sm:text-lg">
              गोवा
            </span>
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-hh-cream/75 sm:text-base">
          Upload one photo, get your official HH Goa 2026 profile frame in seconds —
          no crop, no login, no waiting. Download it, post it with{" "}
          <span className="font-bold text-hh-yellow-soft">#FrameInGoa</span>, done.
        </p>
      </div>
    </section>
  );
}
