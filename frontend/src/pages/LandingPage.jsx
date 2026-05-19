import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  Check,
  Sparkles,
  Calendar,
  Link2,
  Globe2,
  Shield,
  PenTool,
  MessageCircle,
  Quote,
  ArrowUpRight,
  X,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import HeroDoodle from "@/components/HeroDoodle";
import { toast } from "sonner";
import { useAuthDialog } from "@/contexts/AuthDialogContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const normalize = (s) => (s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 31);

const FOUNDER_LOGOS = [
  "Forbes", "Vogue", "TEDx", "Saatchi Gallery", "Outlook",
  "The Economic Times", "Mint", "Condé Nast", "Tatler", "GQ",
];

const FEATURES = [
  {
    icon: Calendar,
    eyebrow: "Scheduling",
    title: "A calendar that respects you.",
    body: "Open windows of time you're actually willing to give. Guests pick, you approve. No back-and-forth.",
  },
  {
    icon: Link2,
    eyebrow: "Instant Meeting",
    title: "One link. Zero install.",
    body: "Generate a private room in a single tap. Share via WhatsApp, Email, or simply a tap on your screen.",
  },
  {
    icon: Globe2,
    eyebrow: "Identity",
    title: "Your name. Your domain.",
    body: "circlemeet.live/yourname or your own custom domain. The internet's most elegant calling card.",
  },
  {
    icon: PenTool,
    eyebrow: "Editorial",
    title: "Designed like a magazine.",
    body: "Long-form bio, milestones, gallery, press. A page that reads, not a link tree that hops.",
  },
  {
    icon: Shield,
    eyebrow: "Privacy",
    title: "Quiet by default.",
    body: "No public inboxes. No spam. Approve the few who deserve a window into your day.",
  },
  {
    icon: MessageCircle,
    eyebrow: "WhatsApp Native",
    title: "Where the world already lives.",
    body: "Built for India and the diaspora — WhatsApp-first sharing, OTP-light onboarding, true mobile-first.",
  },
];

const TIERS = [
  {
    name: "Atelier",
    price: "Free",
    cadence: "forever",
    description: "For thoughtful individuals just opening the door.",
    perks: ["circlemeet.live/yourname", "Instant meeting link", "5 scheduled meetings / month", "Standard profile sections"],
    cta: "Claim your handle",
  },
  {
    name: "Maison",
    price: "₹1,499",
    cadence: "/ month",
    featured: true,
    description: "For founders, speakers, IPS, IAS, and creators who meet often.",
    perks: ["Everything in Atelier", "Unlimited scheduling", "Custom accent colour", "Press, gallery & milestones", "Priority handle reservation"],
    cta: "Begin with Maison",
  },
  {
    name: "Heritage",
    price: "Bespoke",
    cadence: "",
    description: "For institutions, firms, and family offices — fully white-labelled.",
    perks: ["Custom domain (you.com)", "Full white-label brand", "Multiple profile suite", "Dedicated success partner", "SLAs & SSO"],
    cta: "Request an invitation",
  },
];

const VOICES = [
  {
    quote: "I used to dread my inbox. Now I send a single link, and the right meetings find their way in. It's the calmest piece of technology I've adopted in a decade.",
    name: "R. Mehta",
    title: "Managing Partner, family office",
  },
  {
    quote: "It looks like the cover of a book. Which, for someone who has written four, is the highest compliment I can pay a product.",
    name: "Ananya K.",
    title: "Author & TEDx speaker",
  },
  {
    quote: "We rolled CircleMeet out to thirty senior officers. The clarity, the polish — it just feels right for the office.",
    name: "DGP S. Rao",
    title: "State Police Headquarters",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { openAuth } = useAuthDialog();
  const [waitForm, setWaitForm] = useState({ name: "", email: "", role: "" });
  const [submitting, setSubmitting] = useState(false);

  // Hero handle reservation
  const [handle, setHandle] = useState("");
  const [check, setCheck] = useState({ slug: "", available: null, reason: "" });

  useEffect(() => {
    const s = normalize(handle);
    if (s.length < 3) {
      setCheck({ slug: s, available: null, reason: "" });
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${API}/profiles/check`, { params: { slug: s } });
        setCheck(res.data);
      } catch (_e) {
        /* ignore */
      }
    }, 240);
    return () => clearTimeout(t);
  }, [handle]);

  const onReserve = () => {
    const s = normalize(handle);
    if (!s || s.length < 3) {
      toast.error("Pick a handle of at least 3 characters.");
      return;
    }
    if (check.available === false && check.reason === "taken") {
      navigate(`/p/${s}`);
      return;
    }
    openAuth({ mode: "signup", slug: s });
  };

  const submitWaitlist = async (e) => {
    e.preventDefault();
    if (!waitForm.name || !waitForm.email) {
      toast.error("Please share at least your name and email.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/waitlist`, waitForm);
      toast.success("You're on the list. We'll be in touch.");
      setWaitForm({ name: "", email: "", role: "" });
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAFAF7] min-h-screen text-[#0F1115] overflow-x-hidden">
      <Navigation variant="landing" />

      {/* ===== HERO ===== */}
      <section className="relative min-h-[100vh] flex items-center pt-32 pb-20 overflow-hidden">
        {/* soft paper background — no dark tint */}
        <div className="absolute inset-0 -z-10 paper opacity-60" />
        <div className="absolute -top-32 -left-32 w-[40rem] h-[40rem] rounded-full bg-[#1E3A8A]/8 blur-3xl -z-10" />
        <div className="absolute top-1/3 -right-32 w-[36rem] h-[36rem] rounded-full bg-[#FFD580]/20 blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center w-full">
          <div className="lg:col-span-7 fade-up">
            <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-[#1E3A8A]/30 bg-[#1E3A8A]/5">
              <Sparkles size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
              <span className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A]">
                The New Standard · Est. 2025
              </span>
            </div>

            <h1
              data-testid="hero-title"
              className="font-serif text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight text-balance text-[#0F1115] font-light"
            >
              A meeting place
              <br />
              for the
              <span className="italic text-[#1E3A8A]"> few</span>
              <br />
              who matter.
            </h1>

            <p className="mt-8 text-lg sm:text-xl text-black/60 max-w-xl leading-relaxed">
              CircleMeet is the personal communication identity platform for the world's executives, thought leaders, and quiet builders. A page that is unmistakably yours — and a meeting link that is theirs only when you allow it.
            </p>

            <div className="mt-10">
              {/* Handle Reservation Funnel */}
              <div
                data-testid="hero-handle-funnel"
                className={`bg-white border-2 rounded-2xl p-3 transition-all shadow-sm ${
                  check.available === true ? "border-green-500/40 shadow-green-100" :
                  check.available === false ? "border-[#1E3A8A]/30" :
                  "border-black/8"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-black/40 pl-3 pr-1 whitespace-nowrap hidden sm:inline">circlemeet.live/</span>
                  <input
                    data-testid="hero-handle-input"
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(normalize(e.target.value))}
                    placeholder="yourname"
                    onKeyDown={(e) => e.key === "Enter" && onReserve()}
                    className="bg-transparent border-0 outline-none flex-1 text-base sm:text-lg font-mono text-[#0F1115] placeholder:text-black/30 px-2 py-3"
                  />
                  <button
                    data-testid="hero-reserve-btn"
                    onClick={onReserve}
                    className={`px-5 py-3 rounded-full font-medium text-sm transition-all whitespace-nowrap inline-flex items-center gap-2 ${
                      check.available === false && check.reason === "taken"
                        ? "bg-white border border-[#1E3A8A]/40 text-[#1E3A8A] hover:bg-[#1E3A8A]/5"
                        : "bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white"
                    }`}
                  >
                    {check.available === false && check.reason === "taken"
                      ? "Visit profile"
                      : check.available === true
                      ? "Reserve now"
                      : "Check"}
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </button>
                </div>
                {handle.length >= 3 && (
                  <div
                    data-testid="handle-status"
                    className={`flex items-center gap-2 text-xs px-3 pb-1 pt-2 ${
                      check.available === true ? "text-green-700" :
                      check.available === false && check.reason === "taken" ? "text-[#1E3A8A]" :
                      "text-red-600"
                    }`}
                  >
                    {check.available === true && (
                      <>
                        <Sparkles size={12} strokeWidth={1.75} />
                        <span><span className="font-mono">circlemeet.live/{check.slug}</span> is yours. Reserve before someone else does.</span>
                      </>
                    )}
                    {check.available === false && check.reason === "taken" && (
                      <>
                        <Check size={12} strokeWidth={2} />
                        <span><span className="font-mono">circlemeet.live/{check.slug}</span> is taken — visit the profile.</span>
                      </>
                    )}
                    {check.available === false && check.reason !== "taken" && (
                      <>
                        <X size={12} strokeWidth={2} />
                        <span>Not a valid handle — use 3-31 lowercase letters / numbers / hyphens.</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button
                  data-testid="hero-cta-view"
                  onClick={() => navigate("/p/rachel")}
                  className="text-sm text-black/60 hover:text-[#0F1115] transition-colors inline-flex items-center gap-1.5"
                >
                  Or see a live profile <ArrowUpRight size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="mt-12 flex items-center gap-6 text-xs text-black/40">
              <div className="flex items-center gap-2">
                <Check size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                Invite-only
              </div>
              <div className="flex items-center gap-2">
                <Check size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                Reserved handles
              </div>
              <div className="flex items-center gap-2">
                <Check size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                White-glove onboarding
              </div>
            </div>
          </div>

          {/* Doodly hand-drawn illustration replaces the preview card */}
          <div
            className="lg:col-span-5 fade-up"
            style={{ animationDelay: "0.2s" }}
            data-testid="hero-doodle"
          >
            <HeroDoodle />
          </div>
        </div>
      </section>

      {/* ===== MARQUEE ===== */}
      <section className="border-y border-black/5 py-10 overflow-hidden bg-[#FAFAF7]">
        <p className="text-center text-xs uppercase tracking-[0.3em] text-black/30 mb-6">
          Featured in
        </p>
        <div className="relative">
          <div className="marquee flex gap-16 w-max">
            {[...FOUNDER_LOGOS, ...FOUNDER_LOGOS].map((logo, i) => (
              <span
                key={i}
                className="font-serif text-2xl tracking-wide text-black/30 hover:text-black/60 transition-colors whitespace-nowrap italic"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY ===== */}
      <section id="why" className="py-32 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-5">Why CircleMeet</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#0F1115] leading-[1.05] font-light">
              Not a link in bio.
              <br />
              <span className="italic text-black/40">A door.</span>
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-12 text-lg text-black/65 leading-relaxed font-light">
            <p>
              The world has too many profiles, and not enough places worth visiting. CircleMeet is built on a single conviction: that the busiest, most considered people deserve a digital home that is as deliberate as the rest of their lives.
            </p>
            <p>
              Where Linktrees stack and Calendlys schedule, CircleMeet does both — wrapped in editorial restraint. Long-form bio. Milestones written like chapters. A portrait the way a portrait should be hung. And a meeting link they receive only when you decide.
            </p>
            <p>
              We are quiet by design. Invite-only. Reserved handles. White-glove onboarding for those who request it. The opposite of <em className="text-[#1E3A8A] not-italic">notification fatigue</em> — and on purpose.
            </p>
          </div>
        </div>
      </section>

      {/* ===== FEATURES BENTO ===== */}
      <section id="features" className="py-24 px-6 lg:px-8 border-t border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-16">
            <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-5">Features</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0F1115] leading-[1.05] font-light">
              Every detail, considered.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-black/5 border border-black/5 rounded-2xl overflow-hidden">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  data-testid={`feature-card-${i}`}
                  className="bg-[#FAFAF7] hover:bg-[#FFFFFF] p-10 transition-all duration-500 group"
                >
                  <Icon size={28} strokeWidth={1.25} className="text-[#1E3A8A] mb-6 group-hover:scale-110 transition-transform origin-left" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-black/40 mb-3">{f.eyebrow}</p>
                  <h3 className="font-serif text-2xl text-[#0F1115] mb-3 leading-tight">{f.title}</h3>
                  <p className="text-sm text-black/55 leading-relaxed">{f.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-32 px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-5">Three considered acts</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#0F1115] leading-none font-light">
              From handle to <em className="text-[#1E3A8A] not-italic">hello</em>.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { n: "01", title: "Reserve a handle", body: "Pick your name on the world's most exclusive directory. We hold it for you, signed and dated." },
              { n: "02", title: "Compose your page", body: "Portrait, milestones, voice. We help you write it like an editor would — short on noise, long on you." },
              { n: "03", title: "Open the door", body: "Share one link. Generate an instant room. Or open scheduled windows of time. The rest, simply, follows." },
            ].map((step, i) => (
              <div
                key={i}
                className="relative milled-onyx rounded-2xl p-10 hover:-translate-y-1 transition-transform duration-500"
              >
                <p className="font-serif text-7xl text-[#1E3A8A]/30 leading-none mb-6">{step.n}</p>
                <h3 className="font-serif text-2xl text-[#0F1115] mb-3">{step.title}</h3>
                <p className="text-sm text-black/55 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section id="voices" className="py-32 px-6 lg:px-8 border-t border-black/5 bg-[#EEF2FF]/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-5">Voices</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0F1115] leading-none font-light">
              From those already inside.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {VOICES.map((v, i) => (
              <figure
                key={i}
                className="milled-onyx rounded-2xl p-10 flex flex-col"
              >
                <Quote size={28} strokeWidth={1.25} className="text-[#1E3A8A] mb-6" />
                <blockquote className="font-serif text-xl text-black/85 leading-snug italic mb-8 flex-1">
                  "{v.quote}"
                </blockquote>
                <figcaption className="border-t border-black/5 pt-5">
                  <p className="text-[#0F1115] text-sm font-medium">{v.name}</p>
                  <p className="text-black/45 text-xs mt-1">{v.title}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section id="pricing" className="py-32 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-5">Pricing</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0F1115] leading-none font-light">
              Three tiers. One sensibility.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TIERS.map((t, i) => (
              <div
                key={i}
                data-testid={`pricing-tier-${t.name.toLowerCase()}`}
                className={`relative rounded-2xl p-10 transition-all duration-500 ${
                  t.featured
                    ? "bg-gradient-to-b from-[#EEF2FF] to-white border border-[#1E3A8A]/40 royal-glow"
                    : "milled-onyx hover:-translate-y-1"
                }`}
              >
                {t.featured && (
                  <span className="absolute -top-3 left-10 text-[10px] uppercase tracking-[0.3em] bg-[#1E3A8A] text-white px-3 py-1 rounded-full font-medium">
                    Most chosen
                  </span>
                )}
                <h3 className="font-serif text-3xl text-[#0F1115] mb-2">{t.name}</h3>
                <p className="text-sm text-black/50 mb-8 leading-relaxed h-10">{t.description}</p>
                <div className="flex items-baseline gap-2 mb-8">
                  <span className="font-serif text-5xl text-[#0F1115]">{t.price}</span>
                  <span className="text-black/50 text-sm">{t.cadence}</span>
                </div>
                <ul className="space-y-3 mb-10">
                  {t.perks.map((p, j) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-black/70">
                      <Check size={16} strokeWidth={1.5} className="text-[#1E3A8A] mt-0.5 flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
                <button
                  data-testid={`pricing-cta-${t.name.toLowerCase()}`}
                  onClick={() => openAuth({ mode: "signup" })}
                  className={`w-full py-3.5 rounded-full font-medium transition-all ${
                    t.featured
                      ? "bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white"
                      : "border border-black/15 hover:border-[#1E3A8A]/60 text-[#0F1115] hover:bg-[#1E3A8A]/5"
                  }`}
                >
                  {t.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CLAIM / WAITLIST ===== */}
      <section id="claim" className="py-32 px-6 lg:px-8 border-t border-black/5 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[60rem] rounded-full bg-[#1E3A8A]/5 blur-3xl" />
        </div>

        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-6">Claim · By invitation</p>
          <h2 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#0F1115] leading-[0.95] font-light mb-6">
            Hold a handle.
            <br />
            <em className="text-[#1E3A8A] not-italic">Before someone else does.</em>
          </h2>
          <p className="text-black/55 text-lg mb-12 max-w-xl mx-auto leading-relaxed">
            We open a handful of invitations each week. Tell us a little about yourself and we'll be in touch within a day.
          </p>

          <form
            onSubmit={submitWaitlist}
            data-testid="waitlist-form"
            className="crystal-glass rounded-2xl p-2 grid sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 max-w-3xl mx-auto"
          >
            <input
              data-testid="waitlist-name"
              type="text"
              placeholder="Full name"
              value={waitForm.name}
              onChange={(e) => setWaitForm({ ...waitForm, name: e.target.value })}
              className="bg-transparent border-0 px-4 py-3.5 text-[#0F1115] placeholder-black/30 focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]/40 rounded-md"
            />
            <input
              data-testid="waitlist-email"
              type="email"
              placeholder="Email"
              value={waitForm.email}
              onChange={(e) => setWaitForm({ ...waitForm, email: e.target.value })}
              className="bg-transparent border-0 px-4 py-3.5 text-[#0F1115] placeholder-black/30 focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]/40 rounded-md"
            />
            <input
              data-testid="waitlist-role"
              type="text"
              placeholder="What you do"
              value={waitForm.role}
              onChange={(e) => setWaitForm({ ...waitForm, role: e.target.value })}
              className="bg-transparent border-0 px-4 py-3.5 text-[#0F1115] placeholder-black/30 focus:outline-none focus:ring-1 focus:ring-[#1E3A8A]/40 rounded-md"
            />
            <button
              data-testid="waitlist-submit"
              type="submit"
              disabled={submitting}
              className="bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium px-7 py-3.5 rounded-md transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {submitting ? "Sending…" : "Request invite"}
              {!submitting && <ArrowRight size={16} strokeWidth={1.5} />}
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
