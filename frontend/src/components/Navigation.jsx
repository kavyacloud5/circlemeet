import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navigation({ variant = "landing", profileName }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const slug = query.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!slug) return;
    navigate(`/p/${slug}`);
    setOpen(false);
  };

  return (
    <nav
      data-testid="main-nav"
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500",
        scrolled ? "crystal-glass py-3" : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between gap-6">
        <Link to="/" data-testid="logo-link" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="relative w-8 h-8 rounded-full border border-[#1E3A8A]/40 flex items-center justify-center">
            <div className="absolute inset-1 rounded-full bg-[#1E3A8A]/10" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A] relative" />
          </div>
          <span className="font-serif text-xl tracking-wide text-[#0F1115]">CircleMeet</span>
        </Link>

        {/* Inline Search */}
        <form
          onSubmit={handleSearch}
          data-testid="nav-search-form"
          className="hidden md:flex flex-1 max-w-md items-center gap-2 bg-white border border-black/8 hover:border-[#1E3A8A]/40 focus-within:border-[#1E3A8A]/60 rounded-full px-4 py-2 transition-all shadow-sm"
        >
          <Search size={15} strokeWidth={1.75} className="text-[#1E3A8A] flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a profile — try 'ajay'"
            data-testid="nav-search-input"
            className="bg-transparent border-0 outline-none flex-1 text-sm text-[#0F1115] placeholder:text-black/35"
          />
          <kbd className="hidden lg:inline text-[10px] text-black/40 font-mono border border-black/10 rounded px-1.5 py-0.5">↵</kbd>
        </form>

        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          {variant === "landing" && (
            <a
              href="#pricing"
              data-testid="nav-pricing"
              className="text-sm text-black/65 hover:text-[#0F1115] transition-colors"
            >
              Pricing
            </a>
          )}
          <a
            href="/#claim"
            data-testid="nav-claim-cta"
            className="bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-all hover:royal-glow"
          >
            Claim handle
          </a>
        </div>

        <button
          data-testid="mobile-menu-toggle"
          onClick={() => setOpen(!open)}
          className="md:hidden text-[#0F1115]"
          aria-label="Toggle menu"
        >
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white shadow-xl border border-black/5 mt-3 mx-6 rounded-2xl p-5 flex flex-col gap-4">
          <form onSubmit={handleSearch} className="flex items-center gap-2 bg-[#F2F0EA] rounded-full px-4 py-2.5">
            <Search size={15} strokeWidth={1.75} className="text-[#1E3A8A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a profile…"
              data-testid="mobile-search-input"
              className="bg-transparent border-0 outline-none flex-1 text-sm"
            />
          </form>
          {variant === "landing" && (
            <>
              <a href="#why" onClick={() => setOpen(false)} className="text-black/75">Why CircleMeet</a>
              <a href="#features" onClick={() => setOpen(false)} className="text-black/75">Features</a>
              <a href="#voices" onClick={() => setOpen(false)} className="text-black/75">Voices</a>
              <a href="#pricing" onClick={() => setOpen(false)} className="text-black/75">Pricing</a>
            </>
          )}
          <a href="/#claim" className="bg-[#1E3A8A] text-white px-4 py-2.5 rounded-full text-center font-medium">Claim handle</a>
        </div>
      )}
    </nav>
  );
}
