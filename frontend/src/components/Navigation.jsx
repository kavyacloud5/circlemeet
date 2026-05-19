import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navigation({ variant = "landing", profileName }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      data-testid="main-nav"
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500",
        scrolled
          ? "crystal-glass py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
        <Link
          to="/"
          data-testid="logo-link"
          className="flex items-center gap-2.5 group"
        >
          <div className="relative w-8 h-8 rounded-full border border-[#C5A059]/40 flex items-center justify-center">
            <div className="absolute inset-1 rounded-full bg-[#C5A059]/10" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#C5A059] relative" />
          </div>
          <span className="font-serif text-xl tracking-wide text-white">
            CircleMeet
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {variant === "landing" ? (
            <>
              <a
                href="#why"
                data-testid="nav-why"
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                Why CircleMeet
              </a>
              <a
                href="#features"
                data-testid="nav-features"
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                Features
              </a>
              <a
                href="#voices"
                data-testid="nav-voices"
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                Voices
              </a>
              <a
                href="#pricing"
                data-testid="nav-pricing"
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                Pricing
              </a>
            </>
          ) : (
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A059]">
              {profileName ? `viewing · ${profileName}` : "personal profile"}
            </span>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/p/ajay"
            data-testid="nav-demo"
            className="text-sm text-white/70 hover:text-white transition-colors"
          >
            View a profile
          </Link>
          <a
            href="#claim"
            data-testid="nav-claim-cta"
            className="bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] text-sm font-medium px-5 py-2.5 rounded-md transition-all hover:gold-glow"
          >
            Claim handle
          </a>
        </div>

        <button
          data-testid="mobile-menu-toggle"
          onClick={() => setOpen(!open)}
          className="md:hidden text-white"
          aria-label="Toggle menu"
        >
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden crystal-glass mt-3 mx-6 rounded-xl p-6 flex flex-col gap-4">
          <a href="#why" onClick={() => setOpen(false)} className="text-white/80">Why CircleMeet</a>
          <a href="#features" onClick={() => setOpen(false)} className="text-white/80">Features</a>
          <a href="#voices" onClick={() => setOpen(false)} className="text-white/80">Voices</a>
          <a href="#pricing" onClick={() => setOpen(false)} className="text-white/80">Pricing</a>
          <Link to="/p/ajay" className="text-white/80">View a profile</Link>
          <a href="#claim" className="bg-[#C5A059] text-[#0A0A0B] px-4 py-2 rounded-md text-center font-medium">Claim handle</a>
        </div>
      )}
    </nav>
  );
}
