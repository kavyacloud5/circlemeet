import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[#FAFAF7]">
      <div className="text-center max-w-md">
        <p className="text-xs uppercase tracking-[0.3em] text-[#1E3A8A] mb-6">404 · Not Found</p>
        <h1 className="font-serif text-5xl text-[#0F1115] mb-4 leading-none">
          This handle hasn't been claimed.
        </h1>
        <p className="text-black/60 mb-8 leading-relaxed">
          The profile you're looking for is still available — or simply doesn't exist yet.
        </p>
        <Link
          to="/"
          data-testid="back-home-btn"
          className="inline-block bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium px-6 py-3 rounded-full transition-all"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
