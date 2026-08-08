export default function Header() {
  return (
    <header className="relative z-20 flex items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
      <div className="font-display text-sm font-bold leading-tight text-hh-yellow sm:text-base">
        2:47<span className="align-super text-[0.55em]">PM</span>
        <br className="sm:hidden" /> STUDIO
      </div>
      <div className="flex items-center gap-2 rounded-full border border-hh-cream/25 bg-hh-cream/[0.05] px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-hh-cream/80 sm:text-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-hh-pink" />
        HH Goa · Frame Gen
      </div>
    </header>
  );
}
