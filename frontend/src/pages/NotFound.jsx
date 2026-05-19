import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[#0A0A0B]">
      <div className="text-center max-w-md">
        <p className="text-xs uppercase tracking-[0.3em] text-[#C5A059] mb-6">404 · Not Found</p>
        <h1 className="font-serif text-5xl text-white mb-4 leading-none">
          This handle hasn't been claimed.
        </h1>
        <p className="text-white/60 mb-8 leading-relaxed">
          The profile you're looking for is still available — or simply doesn't exist yet.
        </p>
        <Link
          to="/"
          data-testid="back-home-btn"
          className="inline-block bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] font-medium px-6 py-3 rounded-md transition-all"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
