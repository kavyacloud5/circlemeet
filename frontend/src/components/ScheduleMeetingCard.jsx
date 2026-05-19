import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Clock, ArrowRight, Copy, Check } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { safeCopy } from "@/lib/clipboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SLOTS = ["09:00", "10:30", "14:00", "15:30", "17:00", "19:00"];

export default function ScheduleMeetingCard({ profile }) {
  const [date, setDate] = useState();
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!date || !time || !name || !email) {
      toast.error("Please choose a date, time, name and email.");
      return;
    }
    setLoading(true);
    try {
      const [h, m] = time.split(":");
      const scheduled = new Date(date);
      scheduled.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);
      const res = await axios.post(`${API}/meetings`, {
        profile_slug: profile.slug,
        type: "scheduled",
        scheduled_at: scheduled.toISOString(),
        guest_name: name,
        guest_email: email,
        note,
      });
      setResult(res.data);
      toast.success("A window of time is yours.");
    } catch (err) {
      toast.error("Couldn't reserve that slot. Try another.");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async () => {
    if (!result?.meeting_url) return;
    const ok = await safeCopy(result.meeting_url);
    if (ok) {
      setCopied(true);
      toast.success("Link copied.");
      setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error("Couldn't copy — long-press the link to select.");
    }
  };

  const reset = () => {
    setResult(null);
    setDate(undefined);
    setTime("");
    setName("");
    setEmail("");
    setNote("");
  };

  return (
    <div className="milled-onyx rounded-2xl p-7" data-testid="schedule-meeting-card">
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A] mb-2">Scheduled</p>
          <h3 className="font-serif text-2xl text-[#0F1115] leading-tight">Book a window.</h3>
        </div>
        <div className="w-10 h-10 rounded-full border border-[#1E3A8A]/30 flex items-center justify-center">
          <CalendarIcon size={16} strokeWidth={1.5} className="text-[#1E3A8A]" />
        </div>
      </div>

      {!result ? (
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  data-testid="schedule-date-trigger"
                  className="bg-[#FAFAF7] border border-black/10 hover:border-[#1E3A8A]/40 rounded-md px-3.5 py-3 text-sm text-left text-black/80 hover:text-[#0F1115] inline-flex items-center gap-2 transition-all"
                >
                  <CalendarIcon size={14} strokeWidth={1.5} className="text-[#1E3A8A]" />
                  {date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Pick a date"}
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="bg-[#FFFFFF] border border-black/10 p-0 w-auto"
              >
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                  className="text-[#0F1115]"
                />
              </PopoverContent>
            </Popover>

            <select
              data-testid="schedule-time-select"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-[#FAFAF7] border border-black/10 focus:border-[#1E3A8A]/60 rounded-md px-3.5 py-3 text-sm text-black/80 focus:outline-none"
            >
              <option value="">Pick a time</option>
              {SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <input
            data-testid="schedule-name"
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#FAFAF7] border border-black/10 focus:border-[#1E3A8A]/60 rounded-md px-3.5 py-3 text-sm text-[#0F1115] placeholder-black/30 focus:outline-none"
          />
          <input
            data-testid="schedule-email"
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#FAFAF7] border border-black/10 focus:border-[#1E3A8A]/60 rounded-md px-3.5 py-3 text-sm text-[#0F1115] placeholder-black/30 focus:outline-none"
          />
          <textarea
            data-testid="schedule-note"
            rows={2}
            placeholder="A note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-[#FAFAF7] border border-black/10 focus:border-[#1E3A8A]/60 rounded-md px-3.5 py-3 text-sm text-[#0F1115] placeholder-black/30 focus:outline-none resize-none"
          />

          <button
            data-testid="schedule-submit"
            type="submit"
            disabled={loading}
            className="w-full bg-[#1E3A8A] hover:bg-[#2A4DBC] text-white font-medium py-3.5 rounded-full transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2 group"
          >
            {loading ? "Reserving…" : "Reserve window"}
            {!loading && <ArrowRight size={16} strokeWidth={1.5} className="group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>
      ) : (
        <div className="space-y-4" data-testid="schedule-confirmation">
          <div className="bg-[#FAFAF7] border border-[#1E3A8A]/30 rounded-md p-4">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#1E3A8A] mb-2">Confirmed</p>
            <p className="font-serif text-xl text-[#0F1115] leading-tight mb-1">
              {new Date(result.scheduled_at).toLocaleString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-black/60">
              <Clock size={12} strokeWidth={1.5} />
              30 minutes · with {profile.name}
            </div>
          </div>
          <div className="flex items-center gap-2 bg-[#FAFAF7] border border-black/10 rounded-md p-2.5">
            <span className="font-mono text-xs text-black/80 truncate flex-1">{result.meeting_url}</span>
            <button onClick={copyLink} className="p-2 rounded hover:bg-black/5 text-[#1E3A8A]">
              {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
            </button>
          </div>
          <button
            onClick={reset}
            className="w-full text-sm text-black/60 hover:text-[#0F1115] py-2 border border-black/10 hover:border-[#1E3A8A]/40 rounded-md transition-all"
          >
            Book another
          </button>
        </div>
      )}
    </div>
  );
}
