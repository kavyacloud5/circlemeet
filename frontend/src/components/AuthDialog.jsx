import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useAuth, formatApiErrorDetail } from "@/contexts/AuthContext";
import { ArrowRight, Check, X } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const normalize = (s) => (s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 31);

export default function AuthDialog({ open, onOpenChange, initialMode = "signup", initialSlug = "" }) {
  const [mode, setMode] = useState(initialMode);
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", slug: initialSlug });
  const [check, setCheck] = useState({ slug: "", available: null, reason: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setForm((f) => ({ ...f, slug: normalize(initialSlug) }));
    }
  }, [open, initialMode, initialSlug]);

  // debounce slug availability
  useEffect(() => {
    if (mode !== "signup") return;
    const s = normalize(form.slug);
    if (!s || s.length < 3) {
      setCheck({ slug: s, available: null, reason: "" });
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${API}/profiles/check`, { params: { slug: s } });
        setCheck(res.data);
      } catch (_e) {
        setCheck({ slug: s, available: null, reason: "" });
      }
    }, 280);
    return () => clearTimeout(t);
  }, [form.slug, mode]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        if (!form.name || !form.email || !form.password || !form.slug) {
          toast.error("All fields are required.");
          return;
        }
        if (form.password.length < 6) {
          toast.error("Password must be at least 6 characters.");
          return;
        }
        await register({ ...form, slug: normalize(form.slug) });
        toast.success(`Welcome to CircleMeet, ${form.name.split(" ")[0]}.`);
      } else {
        await login(form.email, form.password);
        toast.success("Welcome back.");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Could not complete.");
    } finally {
      setBusy(false);
    }
  };

  const slugHint = useMemo(() => {
    if (mode !== "signup" || !form.slug) return null;
    if (check.available === true)
      return { ok: true, text: `circlemeet.live/${check.slug} is yours.` };
    if (check.available === false)
      return { ok: false, text: check.reason === "taken" ? "Already taken." : check.reason === "reserved" ? "Reserved." : "Invalid handle." };
    return null;
  }, [check, mode, form.slug]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="auth-dialog"
        className="bg-white border border-black/8 text-[#0F1115] max-w-md p-0 overflow-hidden"
      >
        <div className="p-8 pb-2">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl text-[#0F1115] font-light leading-none">
              {mode === "signup" ? "Reserve your handle." : "Welcome back."}
            </DialogTitle>
            <DialogDescription className="text-black/55 mt-2">
              {mode === "signup"
                ? "A handle is for life. Choose it with care."
                : "Sign in to compose your CircleMeet."}
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={submit} className="px-8 pb-8 pt-4 space-y-4">
          {mode === "signup" && (
            <Field label="Full name">
              <input
                data-testid="auth-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ajay Choudhary"
                className="auth-input"
              />
            </Field>
          )}

          <Field label="Email">
            <input
              data-testid="auth-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="auth-input"
            />
          </Field>

          <Field label="Password">
            <input
              data-testid="auth-password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={mode === "signup" ? "Min. 6 characters" : "Your password"}
              className="auth-input"
            />
          </Field>

          {mode === "signup" && (
            <Field label="Handle">
              <div className="flex items-center bg-[#FAFAF7] border border-black/10 focus-within:border-[#1E3A8A]/60 rounded-md overflow-hidden">
                <span className="font-mono text-xs text-black/45 pl-3.5">circlemeet.live/</span>
                <input
                  data-testid="auth-slug"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: normalize(e.target.value) })}
                  placeholder="yourname"
                  className="bg-transparent border-0 outline-none flex-1 px-1 py-3 text-sm font-mono text-[#0F1115] placeholder-black/30"
                />
                {slugHint && (
                  <span className={`pr-3 ${slugHint.ok ? "text-green-700" : "text-red-600"}`}>
                    {slugHint.ok ? <Check size={16} strokeWidth={2} /> : <X size={16} strokeWidth={2} />}
                  </span>
                )}
              </div>
              {slugHint && (
                <p className={`mt-1.5 text-xs ${slugHint.ok ? "text-green-700" : "text-red-600"}`}>
                  {slugHint.text}
                </p>
              )}
            </Field>
          )}

          <button
            data-testid="auth-submit"
            type="submit"
            disabled={busy || (mode === "signup" && check.available === false)}
            className="w-full bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium py-3.5 rounded-full transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {busy ? "Just a moment…" : mode === "signup" ? "Reserve and enter" : "Sign in"}
            {!busy && <ArrowRight size={16} strokeWidth={1.5} />}
          </button>

          <p className="text-center text-sm text-black/55 pt-2">
            {mode === "signup" ? (
              <>Already have a handle?{" "}
                <button type="button" onClick={() => setMode("login")} data-testid="auth-switch-login" className="text-[#1E3A8A] font-medium hover:underline">
                  Sign in
                </button>
              </>
            ) : (
              <>New here?{" "}
                <button type="button" onClick={() => setMode("signup")} data-testid="auth-switch-signup" className="text-[#1E3A8A] font-medium hover:underline">
                  Reserve a handle
                </button>
              </>
            )}
          </p>

          {mode === "login" && (
            <div className="bg-[#FAFAF7] border border-black/5 rounded-md p-3 text-xs text-black/60">
              Demo:&nbsp;
              <span className="font-mono">demo@circlemeet.live</span> /{" "}
              <span className="font-mono">Demo@1234</span>
            </div>
          )}
        </form>

        <style>{`
          .auth-input {
            width: 100%;
            background: #FAFAF7;
            border: 1px solid rgba(0,0,0,0.1);
            border-radius: 0.375rem;
            padding: 0.75rem 0.9rem;
            font-size: 0.875rem;
            color: #0F1115;
            outline: none;
            transition: border-color .15s;
          }
          .auth-input:focus { border-color: rgba(30, 58, 138, 0.6); }
          .auth-input::placeholder { color: rgba(0,0,0,0.3); }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-[0.2em] text-[#1E3A8A] mb-2">{label}</span>
      {children}
    </label>
  );
}
