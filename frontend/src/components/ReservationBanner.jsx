import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Clock, Sparkles, ArrowRight, Mail } from "lucide-react";
import { useAuthDialog } from "@/contexts/AuthDialogContext";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const ANON_KEY = "circlemeet_anon";

function getAnonId() {
  let id = localStorage.getItem(ANON_KEY);
  if (!id) {
    id = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36));
    localStorage.setItem(ANON_KEY, id);
  }
  return id;
}

function formatRemaining(ms) {
  if (ms < 0) ms = 0;
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ReservationBanner({ slug }) {
  const { openAuth } = useAuthDialog();
  const [reservation, setReservation] = useState(null); // null=loading, false=none, object=active
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());

  const anonId = getAnonId();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await axios.get(`${API}/handles/reservation`, { params: { slug, anon_id: anonId } });
        if (cancelled) return;
        if (res.data.reserved) setReservation(res.data);
        else setReservation(false);
      } catch (_e) {
        if (!cancelled) setReservation(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug, anonId]);

  // tick clock
  useEffect(() => {
    if (!reservation || !reservation.expires_at) return;
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [reservation]);

  const reserve = async (e) => {
    e?.preventDefault?.();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email.");
      return;
    }
    setBusy(true);
    try {
      const res = await axios.post(`${API}/handles/reserve`, { slug, email, anon_id: anonId });
      setReservation(res.data);
      toast.success(`circlemeet.live/${slug} is held for you for 24 hours.`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not reserve.");
    } finally {
      setBusy(false);
    }
  };

  const finishSignup = () => openAuth({ mode: "signup", slug });

  if (reservation === null) {
    return <div className="font-serif italic text-black/40">Checking the room…</div>;
  }

  // Active reservation — show countdown
  if (reservation && reservation.expires_at) {
    const remaining = new Date(reservation.expires_at).getTime() - now;
    const expired = remaining <= 0;

    return (
      <div
        data-testid="reservation-active"
        className="relative bg-white border border-[#1E3A8A]/15 rounded-3xl p-8 sm:p-10 shadow-[0_10px_40px_rgba(30,58,138,0.08)] max-w-2xl mx-auto overflow-hidden"
      >
        {/* subtle blue corner glow */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#1E3A8A]/8 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-[#FFD580]/30 blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1E3A8A]/10 border border-[#1E3A8A]/15 mb-6">
            <Sparkles size={12} strokeWidth={1.75} className="text-[#1E3A8A]" />
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A] font-medium">
              {reservation.is_owner ? "Reserved for you" : "Held for another"}
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl text-[#0F1115] leading-tight font-light mb-3">
            {reservation.is_owner ? (
              <>
                <span className="font-mono text-2xl sm:text-3xl text-[#1E3A8A]">circlemeet.live/{slug}</span>
                <br />
                <em className="text-black/70">is yours — for a little while.</em>
              </>
            ) : (
              <>
                <span className="font-mono text-2xl sm:text-3xl text-[#1E3A8A]">circlemeet.live/{slug}</span>
                <br />
                <em className="text-black/70">is being considered by {reservation.email_masked}.</em>
              </>
            )}
          </h2>

          {/* Countdown */}
          <div className="my-8 flex items-center gap-4">
            <Clock size={18} strokeWidth={1.5} className="text-[#1E3A8A]" />
            <div
              data-testid="reservation-countdown"
              className={`font-mono text-3xl sm:text-4xl tracking-tight ${expired ? "text-red-600" : "text-[#0F1115]"}`}
            >
              {expired ? "expired" : formatRemaining(remaining)}
            </div>
            <span className="text-xs uppercase tracking-[0.25em] text-black/40">
              {expired ? "release imminent" : "remaining"}
            </span>
          </div>

          {reservation.is_owner ? (
            <>
              <p className="text-black/60 leading-relaxed mb-6">
                We're holding this handle for <span className="font-mono">{reservation.email_masked}</span>.
                Finish setting up your account before the clock runs out — afterwards anyone may claim it.
              </p>
              <button
                onClick={finishSignup}
                data-testid="reservation-finish-signup"
                className="bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium px-7 py-3.5 rounded-full inline-flex items-center gap-2 transition-all hover:royal-glow"
              >
                Complete signup
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </>
          ) : (
            <p className="text-black/55 leading-relaxed">
              You can wait it out, or pick a related handle below to claim immediately.
            </p>
          )}
        </div>
      </div>
    );
  }

  // No reservation — invite to reserve or sign up
  return (
    <div
      data-testid="reservation-invite"
      className="relative bg-white border border-black/8 rounded-3xl p-8 sm:p-10 shadow-sm max-w-2xl mx-auto overflow-hidden"
    >
      <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#1E3A8A]/8 blur-3xl pointer-events-none" />
      <div className="relative">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 mb-6">
          <Sparkles size={12} strokeWidth={1.75} className="text-green-700" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-green-700 font-medium">Handle available</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl text-[#0F1115] leading-tight font-light mb-4">
          <span className="font-mono text-2xl sm:text-3xl text-[#1E3A8A]">circlemeet.live/{slug}</span>
          <br />
          <em className="text-black/60">is unclaimed.</em>
        </h1>

        <p className="text-black/55 mb-8 leading-relaxed">
          Hold it for 24 hours with just your email — no account needed yet — then complete signup at your own pace.
          Or claim it on the spot.
        </p>

        <form onSubmit={reserve} className="space-y-3">
          <div className="flex items-center gap-2 bg-[#FAFAF7] border border-black/10 focus-within:border-[#1E3A8A]/60 rounded-full px-4 py-2.5 transition-all">
            <Mail size={15} strokeWidth={1.5} className="text-[#1E3A8A]" />
            <input
              data-testid="reservation-email-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent border-0 outline-none flex-1 text-sm text-[#0F1115] placeholder-black/35"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="submit"
              disabled={busy}
              data-testid="reservation-hold-btn"
              className="flex-1 bg-white border border-[#1E3A8A]/40 hover:border-[#1E3A8A] hover:bg-[#1E3A8A]/5 text-[#1E3A8A] font-medium py-3.5 rounded-full transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <Clock size={15} strokeWidth={1.5} />
              {busy ? "Holding…" : "Hold for 24 hours"}
            </button>
            <button
              type="button"
              onClick={finishSignup}
              data-testid="reservation-claim-now-btn"
              className="flex-1 bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium py-3.5 rounded-full transition-all inline-flex items-center justify-center gap-2"
            >
              Claim now
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        </form>

        <p className="text-xs text-black/40 mt-5 text-center">
          We won't email you anything else — just a single reminder before the hold expires.
        </p>
      </div>
    </div>
  );
}
