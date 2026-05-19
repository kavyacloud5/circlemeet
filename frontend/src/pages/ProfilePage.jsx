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
import EditProfileDialog from "@/components/EditProfileDialog";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SOCIAL_ICONS = {
  Linkedin, Twitter, Instagram, Youtube, Globe,
};

export default function ProfilePage() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [notFound, setNotFound] = useState(false);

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
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="font-serif italic text-white/40">Composing the page…</div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <p className="text-xs uppercase tracking-[0.3em] text-[#C5A059] mb-6">Handle available</p>
          <h1 className="font-serif text-5xl text-white mb-4 leading-none">
            circlemeet.live/{slug}
            <br />
            <em className="text-white/40">is unclaimed.</em>
          </h1>
          <p className="text-white/55 mb-8">Reserve it before someone with your name does.</p>
          <a
            href="/#claim"
            data-testid="claim-this-handle"
            className="inline-block bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] font-medium px-6 py-3 rounded-md transition-all"
          >
            Claim this handle
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white">
      <Navigation variant="profile" profileName={profile.name} />

      {/* ===== COVER / IDENTITY ===== */}
      <section className="relative pt-24">
        <div className="relative h-[42vh] sm:h-[50vh] overflow-hidden">
          <img
            src={profile.cover_url}
            alt=""
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/60 via-[#0A0A0B]/40 to-[#0A0A0B]" />
          <div className="absolute inset-0 grain" />
        </div>

        <div className="max-w-5xl mx-auto px-6 lg:px-8 -mt-32 relative z-10">
          <div className="grid sm:grid-cols-[auto_1fr_auto] gap-8 items-end">
            {/* Avatar */}
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden border-2 border-[#C5A059]/40 gold-glow flex-shrink-0">
              <img
                src={profile.avatar_url}
                alt={profile.name}
                data-testid="profile-avatar"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Name + meta */}
            <div className="pb-2">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] mb-3 font-mono">
                circlemeet.live/{profile.slug}
              </p>
              <h1
                data-testid="profile-name"
                className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white leading-[0.95] font-light text-balance"
              >
                {profile.name}
              </h1>
              <p
                data-testid="profile-title"
                className="mt-4 text-white/70 text-base sm:text-lg leading-relaxed"
              >
                {profile.title}
              </p>
              {profile.location && (
                <div className="mt-3 inline-flex items-center gap-2 text-white/50 text-sm">
                  <MapPin size={14} strokeWidth={1.5} />
                  {profile.location}
                </div>
              )}
            </div>

            <button
              data-testid="edit-profile-btn"
              onClick={() => setEditOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 self-start mt-4 px-4 py-2 border border-white/15 hover:border-[#C5A059]/60 rounded-md text-sm text-white/70 hover:text-white transition-all"
            >
              <Pencil size={14} strokeWidth={1.5} />
              Edit profile
            </button>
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
                <div className="h-px w-10 bg-[#C5A059]" />
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059]">About</p>
              </div>
              <p className="font-serif text-2xl sm:text-3xl text-white/85 leading-snug font-light italic mb-6">
                "{profile.tagline}"
              </p>
              <p className="text-white/65 leading-relaxed text-base">{profile.bio}</p>
            </div>

            {/* Achievements */}
            {profile.achievements?.length > 0 && (
              <div data-testid="achievements-section">
                <div className="flex items-center gap-3 mb-8">
                  <div className="h-px w-10 bg-[#C5A059]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059]">Selected accolades</p>
                </div>
                <ul className="space-y-3">
                  {profile.achievements.map((a, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-4 group"
                    >
                      <Award size={16} strokeWidth={1.5} className="text-[#C5A059] mt-1 flex-shrink-0" />
                      <span className="text-white/75 group-hover:text-white transition-colors">{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Milestones / timeline */}
            {profile.milestones?.length > 0 && (
              <div data-testid="milestones-section">
                <div className="flex items-center gap-3 mb-8">
                  <div className="h-px w-10 bg-[#C5A059]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059]">Chapters</p>
                </div>
                <div className="space-y-8 relative before:absolute before:left-[5.5rem] before:top-2 before:bottom-2 before:w-px before:bg-white/10 sm:block hidden">
                  {profile.milestones.map((m, i) => (
                    <div key={i} className="grid grid-cols-[5rem_auto_1fr] gap-6 items-start">
                      <span className="font-mono text-xs text-[#C5A059] pt-1">{m.year}</span>
                      <div className="w-3 h-3 rounded-full border-2 border-[#C5A059] bg-[#0A0A0B] mt-1.5 relative z-10" />
                      <div>
                        <h4 className="font-serif text-xl text-white leading-tight">{m.title}</h4>
                        {m.description && (
                          <p className="text-sm text-white/55 mt-2 leading-relaxed">{m.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Mobile timeline */}
                <div className="sm:hidden space-y-6">
                  {profile.milestones.map((m, i) => (
                    <div key={i} className="border-l border-white/10 pl-5">
                      <span className="font-mono text-xs text-[#C5A059]">{m.year}</span>
                      <h4 className="font-serif text-lg text-white mt-1">{m.title}</h4>
                      {m.description && <p className="text-sm text-white/55 mt-1">{m.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery */}
            {profile.gallery?.length > 0 && (
              <div data-testid="gallery-section">
                <div className="flex items-center gap-3 mb-8">
                  <div className="h-px w-10 bg-[#C5A059]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059]">Moments</p>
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/40 to-transparent" />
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
                <Sparkles size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059]">Reach out</p>
              </div>
              <div className="space-y-2.5">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    data-testid="contact-email"
                    className="flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors py-2 border-b border-white/5 last:border-0"
                  >
                    <Mail size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                    {profile.email}
                  </a>
                )}
                {profile.whatsapp && (
                  <a
                    href={`https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="contact-whatsapp"
                    className="flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors py-2"
                  >
                    <MessageCircle size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                    WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Socials */}
            {profile.socials?.length > 0 && (
              <div className="milled-onyx rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <Link2 size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059]">Elsewhere</p>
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
                        className="flex items-center gap-3 px-4 py-3 rounded-lg border border-white/5 hover:border-[#C5A059]/40 hover:bg-white/[0.02] transition-all text-sm text-white/70 hover:text-white group"
                      >
                        <Icon size={16} strokeWidth={1.5} className="text-[#C5A059]" />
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
      <section className="border-t border-white/5 py-16 px-6 lg:px-8 bg-[#050505]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] mb-2">Powered by</p>
            <p className="font-serif text-2xl text-white">CircleMeet · the personal identity platform</p>
          </div>
          <a
            href="/#claim"
            data-testid="footer-cta-claim"
            className="bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] font-medium px-6 py-3 rounded-md transition-all"
          >
            Claim your own
          </a>
        </div>
      </section>

      <Footer />

      <EditProfileDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        profile={profile}
        onSaved={(p) => {
          setProfile(p);
          setEditOpen(false);
        }}
      />
    </div>
  );
}
