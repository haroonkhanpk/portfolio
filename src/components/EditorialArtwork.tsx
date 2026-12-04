interface EditorialArtworkProps {
  variant: 'editorial-print' | 'kinetic-title' | 'spatial-exhibition';
  title: string;
}

export function EditorialArtwork({ variant, title }: EditorialArtworkProps) {
  if (variant === 'editorial-print') {
    return (
      <div
        role="img"
        aria-label={`${title} geometric editorial spread preview`}
        className="w-full h-full bg-[#001B17] relative overflow-hidden flex items-center justify-center p-6"
      >
        <svg viewBox="0 0 400 225" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="225" fill="#001B17" />
          <line x1="200" y1="16" x2="200" y2="209" stroke="#244039" strokeWidth="1" />
          <rect x="34" y="24" width="150" height="177" fill="#00241E" stroke="#244039" strokeWidth="1" />
          <rect x="216" y="24" width="150" height="177" fill="#063029" stroke="#244039" strokeWidth="1" />
          <rect x="52" y="44" width="64" height="8" fill="#FF941A" />
          <rect x="52" y="64" width="114" height="3" fill="#F5F5F0" opacity="0.7" />
          <rect x="52" y="74" width="96" height="3" fill="#A6AAA6" opacity="0.5" />
          <rect x="52" y="84" width="108" height="3" fill="#A6AAA6" opacity="0.5" />
          <rect x="52" y="106" width="114" height="74" fill="#001B17" stroke="#244039" strokeWidth="1" />
          <circle cx="109" cy="143" r="22" fill="none" stroke="#FF941A" strokeWidth="1.5" />
          <circle cx="291" cy="96" r="42" fill="#FF941A" opacity="0.16" />
          <rect x="236" y="44" width="110" height="90" fill="none" stroke="#FF941A" strokeWidth="1" />
          <rect x="236" y="152" width="84" height="4" fill="#F5F5F0" opacity="0.8" />
          <rect x="236" y="164" width="60" height="3" fill="#A6AAA6" opacity="0.6" />
        </svg>
      </div>
    );
  }

  if (variant === 'kinetic-title') {
    return (
      <div
        role="img"
        aria-label={`${title} kinetic typography frame preview`}
        className="w-full h-full bg-[#001B17] relative overflow-hidden flex items-center justify-center p-6"
      >
        <svg viewBox="0 0 400 225" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="225" fill="#001B17" />
          <path d="M0 170 Q 120 110 240 155 T 400 120" fill="none" stroke="#244039" strokeWidth="1" />
          <path d="M0 190 Q 140 130 260 175 T 400 140" fill="none" stroke="#244039" strokeWidth="1" />
          <path d="M0 60 Q 110 20 220 55 T 400 35" fill="none" stroke="#244039" strokeWidth="1" />
          <rect x="44" y="54" width="312" height="117" fill="#00241E" stroke="#244039" strokeWidth="1" />
          <rect x="64" y="84" width="180" height="18" fill="#F5F5F0" />
          <rect x="64" y="112" width="248" height="18" fill="#FF941A" />
          <line x1="64" y1="146" x2="336" y2="146" stroke="#244039" strokeWidth="1" />
          <circle cx="322" cy="93" r="6" fill="#FF941A" />
        </svg>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${title} spatial exhibition wayfinding preview`}
      className="w-full h-full bg-[#001B17] relative overflow-hidden flex items-center justify-center p-6"
    >
      <svg viewBox="0 0 400 225" className="w-full h-full" aria-hidden="true">
        <rect width="400" height="225" fill="#001B17" />
        <rect x="36" y="28" width="96" height="169" fill="#00241E" stroke="#244039" strokeWidth="1" />
        <rect x="152" y="28" width="96" height="169" fill="#063029" stroke="#FF941A" strokeWidth="1" />
        <rect x="268" y="28" width="96" height="169" fill="#00241E" stroke="#244039" strokeWidth="1" />
        <line x1="56" y1="68" x2="112" y2="68" stroke="#F5F5F0" strokeWidth="3" />
        <line x1="56" y1="80" x2="96" y2="80" stroke="#A6AAA6" strokeWidth="2" />
        <polygon points="184,124 216,124 200,96" fill="#FF941A" />
        <rect x="172" y="146" width="56" height="4" fill="#F5F5F0" />
        <circle cx="316" cy="112" r="24" fill="none" stroke="#F5F5F0" strokeWidth="1.5" />
        <line x1="292" y1="156" x2="340" y2="156" stroke="#FF941A" strokeWidth="2" />
      </svg>
    </div>
  );
}
