/**
 * Hero illustration — team meeting artwork on a soft blue blob backdrop.
 * Uses the user-supplied illustration with floating accent doodles around it.
 */
export default function HeroIllustration() {
  return (
    <div className="relative w-full max-w-[640px] mx-auto">
      {/* soft blue blob backdrop */}
      <div className="absolute -inset-8 bg-[#1E3A8A]/10 blur-3xl rounded-[50%] -z-10" />
      <div className="absolute top-1/4 -right-8 w-40 h-40 bg-[#1E3A8A]/15 blur-2xl rounded-full float-slow -z-10" />
      <div className="absolute bottom-1/4 -left-8 w-32 h-32 bg-[#FFD580]/30 blur-2xl rounded-full float-slower -z-10" />

      {/* floating handle pill (kept from previous doodle) */}
      <div
        className="absolute -top-2 left-4 z-10 bg-[#1E3A8A] text-white px-4 py-1.5 rounded-full font-mono text-xs flex items-center gap-2 shadow-lg shadow-[#1E3A8A]/30 -rotate-6 float-slow"
        data-testid="hero-handle-pill"
      >
        <span>✓</span> circlemeet.live/rachel
      </div>

      {/* floating calendar badge */}
      <svg
        viewBox="0 0 90 70"
        className="absolute top-1/2 -right-4 w-20 h-16 rotate-6 float-slower drop-shadow-md"
        aria-hidden
      >
        <rect x="2" y="12" width="86" height="56" rx="6" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" />
        <line x1="2" y1="28" x2="88" y2="28" stroke="#1E3A8A" strokeWidth="2.5" />
        <line x1="22" y1="4" x2="22" y2="18" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
        <line x1="66" y1="4" x2="66" y2="18" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
        <rect x="44" y="40" width="22" height="22" rx="3" fill="#1E3A8A" />
        <path d="M48 51 L 54 56 L 64 45" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>

      {/* main illustration */}
      <img
        src="https://customer-assets.emergentagent.com/job_meet-brand-hub/artifacts/6dzwvd75_Screenshot%202026-05-19%20at%207.05.26%E2%80%AFPM.png"
        alt="Team collaborating around laptops"
        className="relative w-full h-auto"
        data-testid="hero-illustration"
      />

      {/* sparkles */}
      <svg className="absolute top-8 right-6 w-6 h-6 text-[#1E3A8A] float-slow" viewBox="0 0 24 24" fill="none">
        <path d="M12 2 L12 22 M2 12 L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
