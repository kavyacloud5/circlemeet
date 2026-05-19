import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Search, Check, Sparkles, LayoutGrid } from "lucide-react";
import axios from "axios";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthDialog } from "@/contexts/AuthDialogContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const normalize = (s) => (s || "").toLowerCase().replace(/[^a-z0-9-]/g, "");

export default function Navigation({ variant = "landing", profileName }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [check, setCheck] = useState({ slug: "", available: null });
  const { user, logout } = useAuth();
  const { openAuth } = useAuthDialog();
  const navigate = useNavigate();
  const abortRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Debounced availability check
  useEffect(() => {
    const s = normalize(query);
    if (s.length < 3) {
      setCheck({ slug: s, available: null });
      return;
    }
    const t = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await axios.get(`${API}/profiles/check`, { params: { slug: s }, signal: controller.signal });
        setCheck(res.data);
      } catch (_e) {
        /* ignore */
      }
    }, 240);
    return () => clearTimeout(t);
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    const s = normalize(query);
    if (!s) return;
    if (check.available === false && check.reason === "taken") {
      navigate(`/p/${s}`);
    } else if (check.available === true) {
      openAuth({ mode: "signup", slug: s });
    } else {
      navigate(`/p/${s}`);
    }
    setOpen(false);
  };

  return (
    <nav
      data-testid="main-nav"
      className={cn(
        "fixed top-0 inset-x-0 z-40 transition-all duration-500",
        scrolled ? "crystal-glass py-3" : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between gap-6">
        <Link to="/" data-testid="logo-link" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="relative w-8 h-8 rounded-full border border-[#1E3A8A]/40 flex items-center justify-center">
            <div className="absolute inset-1 rounded-full bg-[#1E3A8A]/10" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A] relative" />
          </div>
          <span className="font-serif text-xl tracking-wide text-[#0F1115]">CircleMeet</span>
        </Link>

        {/* Inline Search with availability hint */}
        <form
          onSubmit={handleSearch}
          data-testid="nav-search-form"
          className="hidden md:flex flex-1 max-w-md items-center gap-2 bg-white border border-black/8 hover:border-[#1E3A8A]/40 focus-within:border-[#1E3A8A]/60 rounded-full px-4 py-2 transition-all shadow-sm"
        >
          <Search size={15} strokeWidth={1.75} className="text-[#1E3A8A] flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(normalize(e.target.value))}
            placeholder="Search a profile — try 'rachel'"
            data-testid="nav-search-input"
            className="bg-transparent border-0 outline-none flex-1 text-sm text-[#0F1115] placeholder:text-black/35 font-mono"
          />
          {query.length >= 3 && check.available === true && (
            <span data-testid="nav-search-available" className="hidden lg:inline-flex items-center gap-1 text-[10px] text-green-700 font-medium pr-1">
              <Sparkles size={11} strokeWidth={2} />
              available
            </span>
          )}
          {query.length >= 3 && check.available === false && check.reason === "taken" && (
            <span data-testid="nav-search-taken" className="hidden lg:inline-flex items-center gap-1 text-[10px] text-[#1E3A8A] font-medium pr-1">
              <Check size={11} strokeWidth={2} />
              visit
            </span>
          )}
        </form>

        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          {variant === "landing" && (
            <a href="#pricing" data-testid="nav-pricing" className="text-sm text-black/65 hover:text-[#0F1115] transition-colors">
              Pricing
            </a>
          )}

          {user ? (
            <>
              <Link
                to="/dashboard"
                data-testid="nav-dashboard"
                className="text-sm text-black/65 hover:text-[#0F1115] transition-colors inline-flex items-center gap-1.5"
              >
                <LayoutGrid size={14} strokeWidth={1.5} />
                Dashboard
              </Link>
              <button
                onClick={() => { logout(); navigate("/"); }}
                data-testid="nav-logout"
                className="text-sm text-black/65 hover:text-[#0F1115] transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => openAuth({ mode: "login" })}
                data-testid="nav-login"
                className="text-sm text-black/65 hover:text-[#0F1115] transition-colors"
              >
                Sign in
              </button>
              <button
                onClick={() => openAuth({ mode: "signup" })}
                data-testid="nav-claim-cta"
                className="bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-all hover:royal-glow"
              >
                Claim handle
              </button>
            </>
          )}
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
          <form onSubmit={handleSearch} className="flex items-center gap-2 bg-[#FAFAF7] rounded-full px-4 py-2.5">
            <Search size={15} strokeWidth={1.75} className="text-[#1E3A8A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(normalize(e.target.value))}
              placeholder="Search a profile…"
              data-testid="mobile-search-input"
              className="bg-transparent border-0 outline-none flex-1 text-sm font-mono"
            />
          </form>
          {variant === "landing" && (
            <a href="#pricing" onClick={() => setOpen(false)} className="text-black/75">Pricing</a>
          )}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)} className="text-black/75">Dashboard</Link>
              <button onClick={() => { logout(); setOpen(false); navigate("/"); }} className="text-left text-black/75">Sign out</button>
            </>
          ) : (
            <>
              <button onClick={() => { openAuth({ mode: "login" }); setOpen(false); }} className="text-left text-black/75">Sign in</button>
              <button onClick={() => { openAuth({ mode: "signup" }); setOpen(false); }} className="bg-[#1E3A8A] text-white px-4 py-2.5 rounded-full text-center font-medium">
                Claim handle
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
