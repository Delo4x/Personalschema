"use client";

import { useState } from "react";
import { updatePasswordAction } from "@/app/admin/actions";
import toast from "react-hot-toast";

interface Props {
  userId: string;
}

export default function ChangePasswordForm({ userId }: Props) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await updatePasswordAction(userId, password);
    setLoading(false);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Lösenord uppdaterat!");
      setPassword("");
      setOpen(false);
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-secondary text-sm flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
        Byt lösenord
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        minLength={6}
        required
        placeholder="Nytt lösenord (min 6 tecken)"
        className="input-field text-sm py-2 flex-1 max-w-xs"
      />
      <button type="submit" disabled={loading} className="btn-primary text-sm py-2">
        {loading ? "..." : "Spara"}
      </button>
      <button
        type="button"
        onClick={() => { setOpen(false); setPassword(""); }}
        className="btn-secondary text-sm py-2"
      >
        Avbryt
      </button>
    </form>
  );
}
