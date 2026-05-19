import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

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
  const [waitForm, setWaitForm] = useState({ name: "", email: "", role: "" });
  const [submitting, setSubmitting] = useState(false);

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
    <div className="bg-[#0A0A0B] min-h-screen text-white overflow-x-hidden">
      <Navigation variant="landing" />

      {/* ===== HERO ===== */}
      <section className="relative min-h-[100vh] flex items-center pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/476b71e7-693e-487e-938a-909e11eca220/images/79d3c7471ffe52d48c46b4aa85edd078284edf149e5cf5849f02af5c3a38b73b.png"
            alt=""
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/40 via-[#0A0A0B]/70 to-[#0A0A0B]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center w-full">
          <div className="lg:col-span-7 fade-up">
            <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-[#C5A059]/30 bg-[#C5A059]/5">
              <Sparkles size={14} strokeWidth={1.5} className="text-[#C5A059]" />
              <span className="text-xs uppercase tracking-[0.25em] text-[#C5A059]">
                The New Standard · Est. 2025
              </span>
            </div>

            <h1
              data-testid="hero-title"
              className="font-serif text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight text-balance text-white font-light"
            >
              A meeting place
              <br />
              for the
              <span className="italic text-[#C5A059]"> few</span>
              <br />
              who matter.
            </h1>

            <p className="mt-8 text-lg sm:text-xl text-white/60 max-w-xl leading-relaxed">
              CircleMeet is the personal communication identity platform for the world's executives, thought leaders, and quiet builders. A page that is unmistakably yours — and a meeting link that is theirs only when you allow it.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <button
                data-testid="hero-cta-claim"
                onClick={() => document.getElementById("claim")?.scrollIntoView({ behavior: "smooth" })}
                className="bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] font-medium px-7 py-4 rounded-md transition-all hover:gold-glow group inline-flex items-center justify-center gap-2"
              >
                Claim your handle
                <ArrowRight size={18} strokeWidth={1.5} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                data-testid="hero-cta-view"
                onClick={() => navigate("/p/ajay")}
                className="border border-white/15 hover:border-[#C5A059]/60 text-white px-7 py-4 rounded-md transition-all inline-flex items-center justify-center gap-2"
              >
                See a live profile
                <ArrowUpRight size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-12 flex items-center gap-6 text-xs text-white/40">
              <div className="flex items-center gap-2">
                <Check size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                Invite-only
              </div>
              <div className="flex items-center gap-2">
                <Check size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                Reserved handles
              </div>
              <div className="flex items-center gap-2">
                <Check size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                White-glove onboarding
              </div>
            </div>
          </div>

          {/* Hero profile card preview */}
          <div className="lg:col-span-5 fade-up" style={{ animationDelay: "0.2s" }}>
            <div className="relative">
              <div className="absolute -inset-4 bg-[#C5A059]/10 blur-3xl rounded-full" />
              <div className="relative crystal-glass rounded-2xl p-1.5">
                <div className="bg-[#0A0A0B] rounded-xl overflow-hidden">
                  <div className="aspect-[4/5] relative">
                    <img
                      src="https://images.unsplash.com/photo-1764545973653-94c40d993495?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwzfHxleGVjdXRpdmUlMjBwb3J0cmFpdCUyMHByb2Zlc3Npb25hbCUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3OTE5NTU4OHww&ixlib=rb-4.1.0&q=85"
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] mb-2">circlemeet.live/ajay</p>
                      <h3 className="font-serif text-3xl text-white leading-none">Ajay Choudhary</h3>
                      <p className="text-sm text-white/70 mt-2">ADGP Gujarat Police · TEDx · Author</p>
                      <div className="mt-5 flex gap-2">
                        <button className="flex-1 bg-[#C5A059] text-[#0A0A0B] text-xs font-medium py-2.5 rounded-md">Schedule</button>
                        <button className="flex-1 border border-white/15 text-white text-xs py-2.5 rounded-md">Instant</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== MARQUEE ===== */}
      <section className="border-y border-white/5 py-10 overflow-hidden bg-[#0A0A0B]">
        <p className="text-center text-xs uppercase tracking-[0.3em] text-white/30 mb-6">
          Featured in
        </p>
        <div className="relative">
          <div className="marquee flex gap-16 w-max">
            {[...FOUNDER_LOGOS, ...FOUNDER_LOGOS].map((logo, i) => (
              <span
                key={i}
                className="font-serif text-2xl tracking-wide text-white/30 hover:text-white/60 transition-colors whitespace-nowrap italic"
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
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] mb-5">Why CircleMeet</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] font-light">
              Not a link in bio.
              <br />
              <span className="italic text-white/40">A door.</span>
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-12 text-lg text-white/65 leading-relaxed font-light">
            <p>
              The world has too many profiles, and not enough places worth visiting. CircleMeet is built on a single conviction: that the busiest, most considered people deserve a digital home that is as deliberate as the rest of their lives.
            </p>
            <p>
              Where Linktrees stack and Calendlys schedule, CircleMeet does both — wrapped in editorial restraint. Long-form bio. Milestones written like chapters. A portrait the way a portrait should be hung. And a meeting link they receive only when you decide.
            </p>
            <p>
              We are quiet by design. Invite-only. Reserved handles. White-glove onboarding for those who request it. The opposite of <em className="text-[#C5A059] not-italic">notification fatigue</em> — and on purpose.
            </p>
          </div>
        </div>
      </section>

      {/* ===== FEATURES BENTO ===== */}
      <section id="features" className="py-24 px-6 lg:px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-16">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] mb-5">Features</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-white leading-[1.05] font-light">
              Every detail, considered.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  data-testid={`feature-card-${i}`}
                  className="bg-[#0A0A0B] hover:bg-[#141415] p-10 transition-all duration-500 group"
                >
                  <Icon size={28} strokeWidth={1.25} className="text-[#C5A059] mb-6 group-hover:scale-110 transition-transform origin-left" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-3">{f.eyebrow}</p>
                  <h3 className="font-serif text-2xl text-white mb-3 leading-tight">{f.title}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{f.body}</p>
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
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] mb-5">Three considered acts</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-white leading-none font-light">
              From handle to <em className="text-[#C5A059] not-italic">hello</em>.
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
                <p className="font-serif text-7xl text-[#C5A059]/30 leading-none mb-6">{step.n}</p>
                <h3 className="font-serif text-2xl text-white mb-3">{step.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section id="voices" className="py-32 px-6 lg:px-8 border-t border-white/5 bg-[#050505]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] mb-5">Voices</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-white leading-none font-light">
              From those already inside.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {VOICES.map((v, i) => (
              <figure
                key={i}
                className="milled-onyx rounded-2xl p-10 flex flex-col"
              >
                <Quote size={28} strokeWidth={1.25} className="text-[#C5A059] mb-6" />
                <blockquote className="font-serif text-xl text-white/85 leading-snug italic mb-8 flex-1">
                  "{v.quote}"
                </blockquote>
                <figcaption className="border-t border-white/5 pt-5">
                  <p className="text-white text-sm font-medium">{v.name}</p>
                  <p className="text-white/45 text-xs mt-1">{v.title}</p>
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
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] mb-5">Pricing</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-white leading-none font-light">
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
                    ? "bg-gradient-to-b from-[#1a1612] to-[#0A0A0B] border border-[#C5A059]/40 gold-glow"
                    : "milled-onyx hover:-translate-y-1"
                }`}
              >
                {t.featured && (
                  <span className="absolute -top-3 left-10 text-[10px] uppercase tracking-[0.3em] bg-[#C5A059] text-[#0A0A0B] px-3 py-1 rounded-full font-medium">
                    Most chosen
                  </span>
                )}
                <h3 className="font-serif text-3xl text-white mb-2">{t.name}</h3>
                <p className="text-sm text-white/50 mb-8 leading-relaxed h-10">{t.description}</p>
                <div className="flex items-baseline gap-2 mb-8">
                  <span className="font-serif text-5xl text-white">{t.price}</span>
                  <span className="text-white/50 text-sm">{t.cadence}</span>
                </div>
                <ul className="space-y-3 mb-10">
                  {t.perks.map((p, j) => (
                    <li key={j} className="flex items-start gap-3 text-sm text-white/70">
                      <Check size={16} strokeWidth={1.5} className="text-[#C5A059] mt-0.5 flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
                <button
                  data-testid={`pricing-cta-${t.name.toLowerCase()}`}
                  onClick={() => document.getElementById("claim")?.scrollIntoView({ behavior: "smooth" })}
                  className={`w-full py-3.5 rounded-md font-medium transition-all ${
                    t.featured
                      ? "bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B]"
                      : "border border-white/15 hover:border-[#C5A059]/60 text-white"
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
      <section id="claim" className="py-32 px-6 lg:px-8 border-t border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[60rem] rounded-full bg-[#C5A059]/5 blur-3xl" />
        </div>

        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] mb-6">Claim · By invitation</p>
          <h2 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white leading-[0.95] font-light mb-6">
            Hold a handle.
            <br />
            <em className="text-[#C5A059] not-italic">Before someone else does.</em>
          </h2>
          <p className="text-white/55 text-lg mb-12 max-w-xl mx-auto leading-relaxed">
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
              className="bg-transparent border-0 px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#C5A059]/40 rounded-md"
            />
            <input
              data-testid="waitlist-email"
              type="email"
              placeholder="Email"
              value={waitForm.email}
              onChange={(e) => setWaitForm({ ...waitForm, email: e.target.value })}
              className="bg-transparent border-0 px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#C5A059]/40 rounded-md"
            />
            <input
              data-testid="waitlist-role"
              type="text"
              placeholder="What you do"
              value={waitForm.role}
              onChange={(e) => setWaitForm({ ...waitForm, role: e.target.value })}
              className="bg-transparent border-0 px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#C5A059]/40 rounded-md"
            />
            <button
              data-testid="waitlist-submit"
              type="submit"
              disabled={submitting}
              className="bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] font-medium px-7 py-3.5 rounded-md transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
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
