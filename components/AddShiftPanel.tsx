"use client";

import { useState } from "react";
import ShiftForm from "./ShiftForm";

interface Props {
  userId: string;
}

export default function AddShiftPanel({ userId }: Props) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="btn-primary flex items-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Lägg till pass
      </button>
    );
  }

  return (
    <div className="card p-5 border border-indigo-500/20">
      <p className="text-sm font-semibold text-indigo-300 mb-4">Nytt arbetspass</p>
      <ShiftForm userId={userId} onClose={() => setOpen(false)} />
    </div>
  );
}
