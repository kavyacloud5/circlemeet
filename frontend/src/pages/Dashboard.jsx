import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { ArrowRight, ExternalLink, Upload, Palette, Save, LogOut, Eye } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ACCENTS = [
  { name: "Royal Blue", value: "#1E3A8A" },
  { name: "Emerald", value: "#0F766E" },
  { name: "Ruby", value: "#9F1239" },
  { name: "Bronze", value: "#92400E" },
  { name: "Charcoal", value: "#1F2937" },
  { name: "Plum", value: "#5B21B6" },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (user === null) navigate("/");
  }, [user, navigate]);

  useEffect(() => {
    if (!user?.slug) return;
    (async () => {
      try {
        const res = await axios.get(`${API}/profiles/${user.slug}`);
        setProfile(res.data);
        setForm({
          name: res.data.name || "",
          title: res.data.title || "",
          tagline: res.data.tagline || "",
          bio: res.data.bio || "",
          location: res.data.location || "",
          email: res.data.email || "",
          whatsapp: res.data.whatsapp || "",
          avatar_url: res.data.avatar_url || "",
          accent_color: res.data.accent_color || "#1E3A8A",
        });
      } catch (_e) {
        toast.error("Could not load your profile.");
      }
    })();
  }, [user]);

  const save = async () => {
    if (!user?.slug) return;
    setSaving(true);
    try {
      const res = await axios.put(`${API}/profiles/${user.slug}`, form);
      setProfile(res.data);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const onAvatarPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, avatar_url: reader.result }));
      toast.success("Avatar staged — hit Save to publish.");
    };
    reader.readAsDataURL(file);
  };

  if (user === undefined || !profile) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center">
        <div className="font-serif italic text-black/40">Composing your room…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#0F1115]">
      <Navigation variant="dashboard" profileName={user?.name} />

      <main className="max-w-6xl mx-auto px-6 lg:px-8 pt-32 pb-20">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-3">Your room · {user.email}</p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#0F1115] font-light leading-none mb-3">
              Compose <em className="text-[#1E3A8A]">{user.name?.split(" ")[0]}</em>'s page.
            </h1>
            <p className="text-black/55">A handle is for life. The page beneath it changes with you.</p>
          </div>
          <div className="flex gap-3">
            <Link
              to={`/p/${user.slug}`}
              data-testid="dashboard-view-profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-black/15 hover:border-[#1E3A8A]/60 hover:bg-white text-sm text-black/70 hover:text-[#0F1115] transition-all"
            >
              <Eye size={14} strokeWidth={1.5} />
              View profile
            </Link>
            <button
              data-testid="dashboard-logout"
              onClick={() => { logout(); navigate("/"); }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-black/15 hover:border-red-300 hover:bg-red-50 text-sm text-black/70 hover:text-red-700 transition-all"
            >
              <LogOut size={14} strokeWidth={1.5} />
              Sign out
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* LEFT — form */}
          <div className="lg:col-span-7 space-y-6">
            <Card title="Identity">
              <div className="flex items-center gap-5">
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-black/8 bg-white flex-shrink-0">
                  {form.avatar_url ? (
                    <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#EEF2FF] to-[#FFF7E6] flex items-center justify-center font-serif text-3xl text-[#1E3A8A]">
                      {user.name?.[0]?.toUpperCase() || "·"}
                    </div>
                  )}
                </div>
                <div>
                  <button
                    onClick={() => fileRef.current?.click()}
                    data-testid="upload-avatar-btn"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-black/15 hover:border-[#1E3A8A]/60 text-sm text-black/70 hover:text-[#0F1115] transition-all bg-white"
                  >
                    <Upload size={14} strokeWidth={1.5} />
                    Upload portrait
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={onAvatarPick} data-testid="avatar-file-input" />
                  <p className="text-xs text-black/40 mt-2">JPG / PNG up to 2 MB. Square works best.</p>
                </div>
              </div>
            </Card>

            <Card title="Voice">
              <Input label="Display name" testid="dash-name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <Input label="Title / Designation" testid="dash-title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} placeholder="ADGP Gujarat Police · TEDx · Author" />
              <Textarea label="Tagline" testid="dash-tagline" rows={2} value={form.tagline} onChange={(v) => setForm({ ...form, tagline: v })} />
              <Textarea label="Bio" testid="dash-bio" rows={5} value={form.bio} onChange={(v) => setForm({ ...form, bio: v })} />
            </Card>

            <Card title="Reach">
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Location" testid="dash-location" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
                <Input label="Email" testid="dash-email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
              </div>
              <Input label="WhatsApp" testid="dash-whatsapp" value={form.whatsapp} onChange={(v) => setForm({ ...form, whatsapp: v })} placeholder="+919999000000" />
            </Card>

            <Card title="Accent">
              <p className="text-sm text-black/55 mb-4">Pick the colour your page wears. The right pick will outlive trends.</p>
              <div className="grid grid-cols-6 gap-3">
                {ACCENTS.map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    data-testid={`accent-${a.value}`}
                    onClick={() => setForm({ ...form, accent_color: a.value })}
                    className={`group relative aspect-square rounded-2xl flex items-end p-2 transition-all ${
                      form.accent_color === a.value ? "ring-2 ring-offset-2 ring-[#0F1115]" : "hover:scale-105"
                    }`}
                    style={{ background: a.value }}
                    title={a.name}
                  >
                    <span className="text-[10px] text-white/80 truncate">{a.name}</span>
                  </button>
                ))}
              </div>
            </Card>

            <div className="flex flex-col sm:flex-row gap-3 sticky bottom-4 z-10">
              <button
                onClick={save}
                disabled={saving}
                data-testid="dashboard-save-btn"
                className="flex-1 bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium py-4 rounded-full transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_10px_30px_rgba(30,58,138,0.25)]"
              >
                <Save size={16} strokeWidth={1.5} />
                {saving ? "Saving…" : "Save changes"}
              </button>
              <Link
                to={`/p/${user.slug}`}
                target="_blank"
                className="inline-flex items-center gap-2 justify-center px-6 py-4 rounded-full border border-black/15 hover:border-[#1E3A8A]/60 text-sm text-black/70 hover:text-[#0F1115] bg-white transition-all"
              >
                Open profile <ExternalLink size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* RIGHT — live preview */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 milled-onyx rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-5 flex items-center gap-2">
                <Palette size={12} strokeWidth={1.5} />
                Live preview
              </p>
              <div className="rounded-2xl overflow-hidden border border-black/5">
                <div className="h-24 relative" style={{ background: `linear-gradient(135deg, ${form.accent_color}22, #FFF7E6)` }}>
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
                    <path d="M0 70 Q 100 50, 200 70 T 400 70" stroke={form.accent_color} strokeWidth="2" opacity="0.25" fill="none" />
                  </svg>
                </div>
                <div className="px-5 pb-5 -mt-10">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white">
                    {form.avatar_url ? (
                      <img src={form.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#EEF2FF] flex items-center justify-center font-serif text-2xl" style={{ color: form.accent_color }}>
                        {(form.name || "·")[0]?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-mono mt-3" style={{ color: form.accent_color }}>
                    circlemeet.live/{user.slug}
                  </p>
                  <h3 className="font-serif text-2xl text-[#0F1115] leading-tight mt-1">
                    {form.name || "Your name"}
                  </h3>
                  <p className="text-sm text-black/65 mt-1">{form.title || "Add a title in the form →"}</p>
                  {form.tagline && (
                    <p className="font-serif italic text-base text-black/75 mt-3 leading-snug">
                      "{form.tagline}"
                    </p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      className="flex-1 text-white text-xs font-medium py-2.5 rounded-full"
                      style={{ background: form.accent_color }}
                    >
                      Schedule
                    </button>
                    <button className="flex-1 border border-black/15 text-[#0F1115] text-xs py-2.5 rounded-full">
                      Instant
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-black/40 mt-4 text-center font-mono">Preview updates as you type</p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="bg-white border border-black/6 rounded-2xl p-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.25em] text-[#1E3A8A] mb-4">{title}</p>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, testid }) {
  return (
    <label className="block">
      <span className="block text-xs text-black/55 mb-1.5">{label}</span>
      <input
        data-testid={testid}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#FAFAF7] border border-black/10 focus:border-[#1E3A8A]/60 rounded-md px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-black/30 outline-none transition-colors"
      />
    </label>
  );
}

function Textarea({ label, value, onChange, rows = 3, testid }) {
  return (
    <label className="block">
      <span className="block text-xs text-black/55 mb-1.5">{label}</span>
      <textarea
        data-testid={testid}
        rows={rows}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#FAFAF7] border border-black/10 focus:border-[#1E3A8A]/60 rounded-md px-3.5 py-2.5 text-sm text-[#0F1115] outline-none resize-none transition-colors"
      />
    </label>
  );
}
