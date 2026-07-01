"use client";

import { useState } from "react";
import { deleteShiftAction } from "@/app/admin/actions";
import { getRoleLabel, getRoleBadgeLight, formatDateShort, calcHours } from "@/lib/utils";
import ShiftForm from "./ShiftForm";
import toast from "react-hot-toast";
import type { Shift } from "@/lib/types";

interface Props {
  shift: Shift;
  userId: string;
}

export default function ShiftRow({ shift, userId }: Props) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const hours = calcHours(shift.start_time, shift.end_time);
  const isPast = new Date(shift.date) < new Date(new Date().toDateString());

  async function handleDelete() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setLoading(true);
    const result = await deleteShiftAction(shift.id, userId);
    if (result?.error) toast.error("Kunde inte ta bort passet.");
    else toast.success("Pass borttaget.");
    setLoading(false);
    setConfirming(false);
  }

  if (editing) {
    return (
      <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl">
        <p className="text-sm font-medium text-indigo-300 mb-4">Redigera pass</p>
        <ShiftForm
          userId={userId}
          editShift={shift}
          onClose={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border transition-all ${
        isPast
          ? "bg-white/2 border-white/5 opacity-60"
          : "bg-white/3 border-white/8 hover:bg-white/5"
      }`}
    >
      {/* Date */}
      <div className="sm:w-36 shrink-0">
        <p className="text-sm font-semibold text-white capitalize">
          {formatDateShort(shift.date)}
        </p>
        {isPast && <span className="text-xs text-slate-500">Passerat</span>}
      </div>

      {/* Times */}
      <div className="flex items-center gap-2 sm:w-32 shrink-0">
        <span className="text-sm text-slate-300 font-mono">
          {shift.start_time.slice(0, 5)}
        </span>
        <span className="text-slate-600">→</span>
        <span className="text-sm text-slate-300 font-mono">
          {shift.end_time.slice(0, 5)}
        </span>
      </div>

      {/* Hours */}
      <div className="sm:w-16 shrink-0">
        <span className="text-sm font-semibold text-teal-400">{hours.toFixed(1)}h</span>
      </div>

      {/* Role badge */}
      <div className="flex-1">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getRoleBadgeLight(shift.work_role)}`}>
          {getRoleLabel(shift.work_role)}
        </span>
        {shift.notes && (
          <span className="ml-2 text-xs text-slate-500 italic">{shift.notes}</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {confirming ? (
          <>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 font-medium"
            >
              {loading ? "..." : "Ta bort"}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10"
            >
              Avbryt
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setEditing(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
              title="Redigera"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Ta bort"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
