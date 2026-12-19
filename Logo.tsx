export function CloudMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path
        d="M19 46c-6 0-10-4.2-10-9.4 0-5 3.7-9 8.6-9.4C18.6 19.8 24.8 14.5 32.2 14.5c6 0 11.1 3.6 13.3 8.8 1.2-.4 2.5-.6 3.7-.6 6.6 0 11.6 5.2 11.6 11.6S55.8 46 49.2 46H19z"
        fill="currentColor"
      />
      <circle cx="50" cy="16" r="5" fill="#FF5D3A" />
    </svg>
  );
}

export function Logo({ name = "BULUT", light = false }: { name?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${light ? "text-white" : "text-ink"}`}>
      <CloudMark className="h-8 w-8" />
      <span className="font-display text-[22px] font-extrabold tracking-[.06em]">{name}</span>
    </span>
  );
}
