export function LogoEar({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      <g fill="currentColor" transform="translate(2, 2)">
        <path d="M2 28 C2 10 12 2 24 2 C26 2 28 4 28 6 C28 8 28 12 30 16 C32 18 34 18 34 18 C34 18 32 22 30 26 C28 30 24 30 18 30 Z" opacity="0.95"/>
        <path d="M42 28 C42 10 32 2 20 2 C18 2 16 4 16 6 C16 8 16 12 14 16 C12 18 10 18 10 18 C10 18 12 22 14 26 C16 30 20 30 26 30 Z" opacity="0.95"/>
        <path d="M8 26 C8 14 14 8 22 8 C24 8 26 10 26 12 C26 14 26 16 28 19 C29 20 30 20 30 20 C30 20 29 23 28 25 C27 28 24 28 20 28 Z" opacity="0.55"/>
        <path d="M36 26 C36 14 30 8 22 8 C20 8 18 10 18 12 C18 14 18 16 16 19 C15 20 14 20 14 20 C14 20 15 23 16 25 C17 28 20 28 24 28 Z" opacity="0.55"/>
      </g>
    </svg>
  );
}

export function PawIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g fill="currentColor">
        <ellipse cx="22" cy="26" rx="7" ry="9" />
        <ellipse cx="42" cy="26" rx="7" ry="9" />
        <ellipse cx="12" cy="38" rx="5" ry="7" />
        <ellipse cx="52" cy="38" rx="5" ry="7" />
        <path d="M32 36c7 0 12 5 12 10.5S39 54 32 54s-12-2-12-7.5S25 36 32 36z" />
      </g>
    </svg>
  );
}

export function PinIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function ShieldIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1 1 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function GlobeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
    </svg>
  );
}
