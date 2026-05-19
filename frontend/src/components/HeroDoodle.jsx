/**
 * Hand-drawn SVG illustration for the hero section.
 * Doodly royal-blue line art: circles, a calendar, sparkles,
 * a stylised portrait blob, dotted arrows. All on transparent bg.
 */
export default function HeroDoodle() {
  return (
    <div className="relative w-full aspect-square max-w-[560px] mx-auto">
      {/* soft watercolour blob */}
      <div className="absolute -inset-6 bg-[#1E3A8A]/8 blur-3xl rounded-full" />
      <div className="absolute top-1/4 right-0 w-40 h-40 bg-[#1E3A8A]/10 blur-2xl rounded-full float-slow" />
      <div className="absolute bottom-1/4 left-0 w-32 h-32 bg-[#FFD580]/30 blur-2xl rounded-full float-slower" />

      <svg
        viewBox="0 0 560 560"
        className="relative w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <pattern id="dots" x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#1E3A8A" opacity="0.25" />
          </pattern>
        </defs>

        {/* big squiggly underline */}
        <path
          d="M60 110 Q 110 80, 160 110 T 260 110 T 360 110 T 460 110"
          stroke="#1E3A8A"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
          className="doodle-stroke"
        />

        {/* portrait blob — friendly doodle face */}
        <g className="float-slow" style={{ transformOrigin: "280px 250px" }}>
          {/* head */}
          <ellipse
            cx="280"
            cy="240"
            rx="120"
            ry="135"
            fill="#FFFFFF"
            stroke="#1E3A8A"
            strokeWidth="3"
            className="doodle-stroke doodle-stroke-2"
          />
          {/* hair scribble */}
          <path
            d="M180 170 Q 200 110, 260 120 Q 290 95, 330 125 Q 380 115, 385 175 Q 400 200, 380 220"
            stroke="#1E3A8A"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="#1E3A8A"
            fillOpacity="0.92"
            className="doodle-stroke doodle-stroke-3"
          />
          {/* dot eyes */}
          <circle cx="245" cy="240" r="6" fill="#0F1115" />
          <circle cx="320" cy="240" r="6" fill="#0F1115" />
          {/* smile */}
          <path
            d="M240 290 Q 280 320, 320 290"
            stroke="#0F1115"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* cheek dots */}
          <circle cx="220" cy="275" r="6" fill="#FFD580" opacity="0.7" />
          <circle cx="340" cy="275" r="6" fill="#FFD580" opacity="0.7" />
          {/* neck + collar */}
          <path
            d="M250 365 L 250 405 Q 280 425, 310 405 L 310 365"
            stroke="#1E3A8A"
            strokeWidth="3"
            fill="#FFFFFF"
          />
          {/* shirt v */}
          <path
            d="M205 410 Q 250 440, 280 460 Q 310 440, 355 410 L 355 530 L 205 530 Z"
            fill="#1E3A8A"
            opacity="0.9"
          />
          {/* shirt highlight */}
          <path d="M280 460 L 280 530" stroke="#FAFAF7" strokeWidth="2" opacity="0.6" />
        </g>

        {/* sparkles */}
        <g className="float-slower">
          <path d="M90 220 L 90 250 M 75 235 L 105 235" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="90" cy="235" r="3" fill="#1E3A8A" />
        </g>
        <g className="float-slow">
          <path d="M470 180 L 470 210 M 455 195 L 485 195" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="float-slower">
          <path d="M495 380 L 495 405 M 482 392 L 508 392" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* tiny doodle calendar floating top-right */}
        <g transform="translate(420 60) rotate(-8)" className="float-slow">
          <rect x="0" y="14" width="80" height="62" rx="6" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" />
          <line x1="0" y1="30" x2="80" y2="30" stroke="#1E3A8A" strokeWidth="2.5" />
          <line x1="20" y1="6" x2="20" y2="20" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="6" x2="60" y2="20" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
          {/* checked day */}
          <rect x="40" y="42" width="22" height="22" rx="3" fill="#1E3A8A" />
          <path d="M44 53 L 50 58 L 60 47" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* dots */}
          <circle cx="14" cy="48" r="2" fill="#1E3A8A" opacity="0.5" />
          <circle cx="28" cy="48" r="2" fill="#1E3A8A" opacity="0.5" />
          <circle cx="14" cy="62" r="2" fill="#1E3A8A" opacity="0.5" />
          <circle cx="28" cy="62" r="2" fill="#1E3A8A" opacity="0.5" />
        </g>

        {/* doodle link tag bottom-left */}
        <g transform="translate(50 420) rotate(-6)" className="float-slower">
          <rect x="0" y="0" width="150" height="44" rx="22" fill="#1E3A8A" />
          <text x="22" y="28" fill="#FFFFFF" fontSize="14" fontFamily="JetBrains Mono, monospace">
            circlemeet.live/
          </text>
          <path
            d="M16 16 L 8 24 L 16 32"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0"
          />
        </g>

        {/* hand-drawn dotted arrow connecting calendar to face */}
        <path
          d="M430 110 Q 380 140, 360 170"
          stroke="#1E3A8A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="2 8"
          fill="none"
          opacity="0.65"
        />
        {/* arrowhead */}
        <path d="M358 167 L 364 178 L 372 168" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* tiny heart */}
        <g transform="translate(440 480)" className="float-slow">
          <path
            d="M0 8 C 0 0, 12 0, 12 10 C 12 0, 24 0, 24 8 C 24 18, 12 26, 12 26 C 12 26, 0 18, 0 8 Z"
            fill="#FF6B6B"
            opacity="0.85"
          />
        </g>

        {/* small dotted circle decoration */}
        <circle cx="120" cy="130" r="44" fill="url(#dots)" />
        <circle cx="450" cy="290" r="34" fill="url(#dots)" />
      </svg>
    </div>
  );
}
