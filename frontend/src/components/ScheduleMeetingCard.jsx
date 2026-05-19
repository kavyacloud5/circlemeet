import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Clock, ArrowRight, Copy, Check } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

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
    await navigator.clipboard.writeText(result.meeting_url);
    setCopied(true);
    toast.success("Link copied.");
    setTimeout(() => setCopied(false), 1800);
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
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] mb-2">Scheduled</p>
          <h3 className="font-serif text-2xl text-white leading-tight">Book a window.</h3>
        </div>
        <div className="w-10 h-10 rounded-full border border-[#C5A059]/30 flex items-center justify-center">
          <CalendarIcon size={16} strokeWidth={1.5} className="text-[#C5A059]" />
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
                  className="bg-[#0A0A0B] border border-white/10 hover:border-[#C5A059]/40 rounded-md px-3.5 py-3 text-sm text-left text-white/80 hover:text-white inline-flex items-center gap-2 transition-all"
                >
                  <CalendarIcon size={14} strokeWidth={1.5} className="text-[#C5A059]" />
                  {date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Pick a date"}
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="bg-[#141415] border border-white/10 p-0 w-auto"
              >
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                  className="text-white"
                />
              </PopoverContent>
            </Popover>

            <select
              data-testid="schedule-time-select"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-[#0A0A0B] border border-white/10 focus:border-[#C5A059]/60 rounded-md px-3.5 py-3 text-sm text-white/80 focus:outline-none"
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
            className="w-full bg-[#0A0A0B] border border-white/10 focus:border-[#C5A059]/60 rounded-md px-3.5 py-3 text-sm text-white placeholder-white/30 focus:outline-none"
          />
          <input
            data-testid="schedule-email"
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#0A0A0B] border border-white/10 focus:border-[#C5A059]/60 rounded-md px-3.5 py-3 text-sm text-white placeholder-white/30 focus:outline-none"
          />
          <textarea
            data-testid="schedule-note"
            rows={2}
            placeholder="A note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-[#0A0A0B] border border-white/10 focus:border-[#C5A059]/60 rounded-md px-3.5 py-3 text-sm text-white placeholder-white/30 focus:outline-none resize-none"
          />

          <button
            data-testid="schedule-submit"
            type="submit"
            disabled={loading}
            className="w-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A0A0B] font-medium py-3.5 rounded-md transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2 group"
          >
            {loading ? "Reserving…" : "Reserve window"}
            {!loading && <ArrowRight size={16} strokeWidth={1.5} className="group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>
      ) : (
        <div className="space-y-4" data-testid="schedule-confirmation">
          <div className="bg-[#0A0A0B] border border-[#C5A059]/30 rounded-md p-4">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] mb-2">Confirmed</p>
            <p className="font-serif text-xl text-white leading-tight mb-1">
              {new Date(result.scheduled_at).toLocaleString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-white/60">
              <Clock size={12} strokeWidth={1.5} />
              30 minutes · with {profile.name}
            </div>
          </div>
          <div className="flex items-center gap-2 bg-[#0A0A0B] border border-white/10 rounded-md p-2.5">
            <span className="font-mono text-xs text-white/80 truncate flex-1">{result.meeting_url}</span>
            <button onClick={copyLink} className="p-2 rounded hover:bg-white/5 text-[#C5A059]">
              {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
            </button>
          </div>
          <button
            onClick={reset}
            className="w-full text-sm text-white/60 hover:text-white py-2 border border-white/10 hover:border-[#C5A059]/40 rounded-md transition-all"
          >
            Book another
          </button>
        </div>
      )}
    </div>
  );
}
