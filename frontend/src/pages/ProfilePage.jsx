import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  MapPin,
  Mail,
  MessageCircle,
  Link2,
  Linkedin,
  Twitter,
  Instagram,
  Youtube,
  Globe,
  Sparkles,
  Pencil,
  Award,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import InstantMeetingCard from "@/components/InstantMeetingCard";
import ScheduleMeetingCard from "@/components/ScheduleMeetingCard";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthDialog } from "@/contexts/AuthDialogContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SOCIAL_ICONS = {
  Linkedin, Twitter, Instagram, Youtube, Globe,
};

export default function ProfilePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { openAuth } = useAuthDialog();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const isOwner = !!user && !!profile && user.slug === profile.slug;
  const accent = profile?.accent_color || "#1E3A8A";

  const load = async () => {
    try {
      const res = await axios.get(`${API}/profiles/${slug}`);
      setProfile(res.data);
      setNotFound(false);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center">
        <div className="font-serif italic text-black/40">Composing the page…</div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="text-xs uppercase tracking-[0.3em] text-[#1E3A8A] mb-6">Handle available</p>
          <h1 className="font-serif text-5xl text-[#0F1115] mb-4 leading-none">
            circlemeet.live/{slug}
            <br />
            <em className="text-black/40">is unclaimed.</em>
          </h1>
          <p className="text-black/55 mb-8">Reserve it before someone with your name does.</p>
          <button
            onClick={() => openAuth({ mode: "signup", slug })}
            data-testid="claim-this-handle"
            className="inline-block bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium px-6 py-3 rounded-full transition-all"
          >
            Claim this handle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#0F1115]">
      <Navigation variant="profile" profileName={profile.name} />

      {/* ===== COVER / IDENTITY ===== */}
      <section className="relative pt-24">
        <div
          className="relative h-[32vh] sm:h-[40vh] overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${accent}1F 0%, #FAFAF7 50%, #FFF7E6 100%)` }}
        >
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" fill="none">
            <path d="M-20 320 Q 200 280, 400 310 T 800 300 T 1220 330" stroke={accent} strokeWidth="2" opacity="0.18" strokeLinecap="round" />
            <path d="M-20 360 Q 200 330, 400 360 T 800 350 T 1220 380" stroke={accent} strokeWidth="2" opacity="0.12" strokeLinecap="round" />
            <circle cx="120" cy="80" r="40" stroke={accent} strokeWidth="2" opacity="0.18" fill="none" />
            <circle cx="980" cy="120" r="60" stroke={accent} strokeWidth="2" opacity="0.14" fill="none" />
            <path d="M 1050 60 L 1050 100 M 1030 80 L 1070 80" stroke={accent} strokeWidth="3" opacity="0.4" strokeLinecap="round" />
            <path d="M 80 200 L 80 230 M 65 215 L 95 215" stroke={accent} strokeWidth="3" opacity="0.4" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 grain" />
        </div>

        <div className="max-w-5xl mx-auto px-6 lg:px-8 -mt-24 relative z-10">
          <div className="grid sm:grid-cols-[auto_1fr_auto] gap-8 items-end">
            <div
              className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden border-4 border-white flex-shrink-0 bg-white"
              style={{ boxShadow: `0 8px 28px ${accent}40` }}
            >
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.name}
                  data-testid="profile-avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-serif text-7xl" style={{ background: `${accent}15`, color: accent }}>
                  {profile.name?.[0]?.toUpperCase() || "·"}
                </div>
              )}
            </div>

            <div className="pb-2">
              <p
                className="text-[10px] uppercase tracking-[0.3em] mb-3 font-mono"
                style={{ color: accent }}
              >
                circlemeet.live/{profile.slug}
              </p>
              <h1
                data-testid="profile-name"
                className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#0F1115] leading-[0.95] font-light text-balance"
              >
                {profile.name}
              </h1>
              {profile.title && (
                <p data-testid="profile-title" className="mt-4 text-black/70 text-base sm:text-lg leading-relaxed">
                  {profile.title}
                </p>
              )}
              {profile.location && (
                <div className="mt-3 inline-flex items-center gap-2 text-black/50 text-sm">
                  <MapPin size={14} strokeWidth={1.5} />
                  {profile.location}
                </div>
              )}
            </div>

            {isOwner && (
              <button
                data-testid="edit-profile-btn"
                onClick={() => window.location.href = "/dashboard"}
                className="inline-flex items-center gap-2 self-start mt-4 px-4 py-2 border hover:bg-white rounded-full text-sm text-black/70 hover:text-[#0F1115] transition-all bg-white/50"
                style={{ borderColor: `${accent}40` }}
              >
                <Pencil size={14} strokeWidth={1.5} />
                Edit in Dashboard
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ===== CONTENT GRID ===== */}
      <section className="max-w-5xl mx-auto px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
          {/* LEFT MAIN */}
          <div className="lg:col-span-7 space-y-16">
            {/* About */}
            <div data-testid="about-section">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-10 bg-[#1E3A8A]" />
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A]">About</p>
              </div>
              <p className="font-serif text-2xl sm:text-3xl text-black/85 leading-snug font-light italic mb-6">
                "{profile.tagline}"
              </p>
              <p className="text-black/65 leading-relaxed text-base">{profile.bio}</p>
            </div>

            {/* Achievements */}
            {profile.achievements?.length > 0 && (
              <div data-testid="achievements-section">
                <div className="flex items-center gap-3 mb-8">
                  <div className="h-px w-10 bg-[#1E3A8A]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A]">Selected accolades</p>
                </div>
                <ul className="space-y-3">
                  {profile.achievements.map((a, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-4 group"
                    >
                      <Award size={16} strokeWidth={1.5} className="text-[#1E3A8A] mt-1 flex-shrink-0" />
                      <span className="text-black/75 group-hover:text-[#0F1115] transition-colors">{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Milestones / timeline */}
            {profile.milestones?.length > 0 && (
              <div data-testid="milestones-section">
                <div className="flex items-center gap-3 mb-8">
                  <div className="h-px w-10 bg-[#1E3A8A]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A]">Chapters</p>
                </div>
                <div className="space-y-8 relative before:absolute before:left-[5.5rem] before:top-2 before:bottom-2 before:w-px before:bg-black/10 sm:block hidden">
                  {profile.milestones.map((m, i) => (
                    <div key={i} className="grid grid-cols-[5rem_auto_1fr] gap-6 items-start">
                      <span className="font-mono text-xs text-[#1E3A8A] pt-1">{m.year}</span>
                      <div className="w-3 h-3 rounded-full border-2 border-[#1E3A8A] bg-[#FAFAF7] mt-1.5 relative z-10" />
                      <div>
                        <h4 className="font-serif text-xl text-[#0F1115] leading-tight">{m.title}</h4>
                        {m.description && (
                          <p className="text-sm text-black/55 mt-2 leading-relaxed">{m.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Mobile timeline */}
                <div className="sm:hidden space-y-6">
                  {profile.milestones.map((m, i) => (
                    <div key={i} className="border-l border-black/10 pl-5">
                      <span className="font-mono text-xs text-[#1E3A8A]">{m.year}</span>
                      <h4 className="font-serif text-lg text-[#0F1115] mt-1">{m.title}</h4>
                      {m.description && <p className="text-sm text-black/55 mt-1">{m.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery */}
            {profile.gallery?.length > 0 && (
              <div data-testid="gallery-section">
                <div className="flex items-center gap-3 mb-8">
                  <div className="h-px w-10 bg-[#1E3A8A]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A]">Moments</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {profile.gallery.map((src, i) => (
                    <div
                      key={i}
                      className={`relative overflow-hidden rounded-xl ${
                        i % 3 === 0 ? "col-span-2 aspect-[16/9]" : "aspect-square"
                      } group`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-28 self-start">
            <ScheduleMeetingCard profile={profile} />
            <InstantMeetingCard profile={profile} />

            {/* Contact strip */}
            <div className="milled-onyx rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A]">Reach out</p>
              </div>
              <div className="space-y-2.5">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    data-testid="contact-email"
                    className="flex items-center gap-3 text-sm text-black/70 hover:text-[#0F1115] transition-colors py-2 border-b border-black/5 last:border-0"
                  >
                    <Mail size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                    {profile.email}
                  </a>
                )}
                {profile.whatsapp && (
                  <a
                    href={`https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="contact-whatsapp"
                    className="flex items-center gap-3 text-sm text-black/70 hover:text-[#0F1115] transition-colors py-2"
                  >
                    <MessageCircle size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                    WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Socials */}
            {profile.socials?.length > 0 && (
              <div className="milled-onyx rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <Link2 size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A]">Elsewhere</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {profile.socials.map((s, i) => {
                    const Icon = SOCIAL_ICONS[s.icon] || Globe;
                    return (
                      <a
                        key={i}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        data-testid={`social-${s.label.toLowerCase().replace(/[^a-z]/g, "")}`}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg border border-black/5 hover:border-[#1E3A8A]/40 hover:bg-black/[0.02] transition-all text-sm text-black/70 hover:text-[#0F1115] group"
                      >
                        <Icon size={16} strokeWidth={1.5} className="text-[#1E3A8A]" />
                        {s.label}
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Watermark CTA */}
      <section className="border-t border-black/5 py-16 px-6 lg:px-8 bg-[#EEF2FF]/40">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A] mb-2">Powered by</p>
            <p className="font-serif text-2xl text-[#0F1115]">CircleMeet · the personal identity platform</p>
          </div>
          <a
            href="/#claim"
            data-testid="footer-cta-claim"
            className="bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium px-6 py-3 rounded-full transition-all"
          >
            Claim your own
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
