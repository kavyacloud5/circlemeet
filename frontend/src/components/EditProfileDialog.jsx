import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function EditProfileDialog({ open, onOpenChange, profile, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        title: profile.title || "",
        tagline: profile.tagline || "",
        bio: profile.bio || "",
        location: profile.location || "",
        email: profile.email || "",
        whatsapp: profile.whatsapp || "",
        avatar_url: profile.avatar_url || "",
        cover_url: profile.cover_url || "",
      });
    }
  }, [profile]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await axios.put(`${API}/profiles/${profile.slug}`, form);
      toast.success("Profile updated.");
      onSaved?.(res.data);
    } catch (err) {
      toast.error("Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  const field = (key, label, opts = {}) => (
    <div className="space-y-2">
      <Label htmlFor={key} className="text-xs uppercase tracking-[0.2em] text-[#1E3A8A]">
        {label}
      </Label>
      {opts.textarea ? (
        <Textarea
          id={key}
          data-testid={`edit-${key}`}
          rows={opts.rows || 4}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="bg-[#FAFAF7] border-black/10 focus:border-[#1E3A8A]/60 text-[#0F1115] placeholder-black/30"
          placeholder={opts.placeholder}
        />
      ) : (
        <Input
          id={key}
          data-testid={`edit-${key}`}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="bg-[#FAFAF7] border-black/10 focus:border-[#1E3A8A]/60 text-[#0F1115] placeholder-black/30"
          placeholder={opts.placeholder}
        />
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="edit-profile-dialog"
        className="bg-[#FFFFFF] border border-black/10 text-[#0F1115] max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-3xl text-[#0F1115] font-light">
            Edit profile
          </DialogTitle>
          <DialogDescription className="text-black/55">
            A page is a portrait. Compose it the way you'd compose yourself.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {field("name", "Name")}
          {field("title", "Title", { placeholder: "Role · Designation · Honours" })}
          {field("tagline", "Tagline", { textarea: true, rows: 2 })}
          {field("bio", "Bio", { textarea: true, rows: 5 })}
          <div className="grid grid-cols-2 gap-4">
            {field("location", "Location")}
            {field("email", "Email")}
          </div>
          {field("whatsapp", "WhatsApp", { placeholder: "+919999000000" })}
          {field("avatar_url", "Avatar URL")}
          {field("cover_url", "Cover image URL")}
        </div>

        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            className="px-5 py-2.5 rounded-md border border-black/15 hover:border-black/30 text-black/70 hover:text-[#0F1115] text-sm transition-all"
          >
            Cancel
          </button>
          <button
            data-testid="save-profile-btn"
            onClick={save}
            disabled={saving}
            className="px-6 py-2.5 rounded-md bg-[#1E3A8A] hover:bg-[#2A4DBC] text-[#FAFAF7] font-medium text-sm transition-all disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
