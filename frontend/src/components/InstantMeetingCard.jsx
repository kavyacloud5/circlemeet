import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Zap, Copy, Check, Mail } from "lucide-react";
import { safeCopy } from "@/lib/clipboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function InstantMeetingCard({ profile }) {
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/meetings`, {
        profile_slug: profile.slug,
        type: "instant",
      });
      setLink(res.data.meeting_url);
      toast.success("Meeting room opened. Share the door.");
    } catch (err) {
      toast.error("Could not open a room. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!link) return;
    const ok = await safeCopy(link);
    if (ok) {
      setCopied(true);
      toast.success("Link copied.");
      setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error("Couldn't copy — long-press the link to select.");
    }
  };

  const waText = encodeURIComponent(`Hi — let's meet now: ${link}`);

  return (
    <div className="crystal-glass rounded-2xl p-7" data-testid="instant-meeting-card">
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A] mb-2">Instant</p>
          <h3 className="font-serif text-2xl text-[#0F1115] leading-tight">Talk now.</h3>
        </div>
        <div className="w-10 h-10 rounded-full border border-[#1E3A8A]/30 flex items-center justify-center">
          <Zap size={16} strokeWidth={1.5} className="text-[#1E3A8A]" />
        </div>
      </div>
      <p className="text-sm text-black/55 mb-5 leading-relaxed">
        Open a private room. Share it on WhatsApp or by email. No installs.
      </p>

      {!link ? (
        <button
          data-testid="generate-instant-link"
          onClick={generate}
          disabled={loading}
          className="w-full bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium py-3.5 rounded-full transition-all disabled:opacity-50"
        >
          {loading ? "Opening room…" : "Generate meeting link"}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-[#FAFAF7] border border-black/10 rounded-md p-2.5">
            <span
              data-testid="instant-meeting-link"
              className="font-mono text-xs text-black/80 truncate flex-1"
            >
              {link}
            </span>
            <button
              data-testid="copy-instant-link"
              onClick={copy}
              className="p-2 rounded hover:bg-black/5 text-[#1E3A8A]"
              aria-label="Copy link"
            >
              {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              data-testid="share-whatsapp"
              className="text-center py-2.5 rounded-md border border-black/10 hover:border-[#1E3A8A]/40 text-sm text-black/80 hover:text-[#0F1115] transition-all"
            >
              WhatsApp
            </a>
            <a
              href={`mailto:?subject=Meeting link&body=${waText}`}
              data-testid="share-email"
              className="inline-flex items-center justify-center gap-2 py-2.5 rounded-md border border-black/10 hover:border-[#1E3A8A]/40 text-sm text-black/80 hover:text-[#0F1115] transition-all"
            >
              <Mail size={14} strokeWidth={1.5} />
              Email
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
