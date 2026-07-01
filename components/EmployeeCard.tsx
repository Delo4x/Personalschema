"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteEmployeeAction } from "@/app/admin/actions";
import { getRoleLabel, getRoleColor } from "@/lib/utils";
import toast from "react-hot-toast";
import type { User } from "@/lib/types";

interface Props {
  employee: User & { shift_count: number; total_hours: number };
}

export default function EmployeeCard({ employee }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setLoading(true);
    const result = await deleteEmployeeAction(employee.id);
    if (result?.error) {
      toast.error("Kunde inte ta bort medarbetaren.");
    } else {
      toast.success(`${employee.full_name} borttagen.`);
    }
    setLoading(false);
    setConfirming(false);
  }

  return (
    <div className="card-hover p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-lg font-bold text-indigo-300">
            {employee.full_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-white">{employee.full_name}</p>
            <p className="text-xs text-slate-500">@{employee.username}</p>
          </div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getRoleColor(employee.work_role)}`}>
          {getRoleLabel(employee.work_role)}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/3 rounded-xl p-3 border border-white/5">
          <p className="text-xs text-slate-500 mb-0.5">Pass</p>
          <p className="text-xl font-bold text-white">{employee.shift_count}</p>
        </div>
        <div className="bg-white/3 rounded-xl p-3 border border-white/5">
          <p className="text-xs text-slate-500 mb-0.5">Timmar</p>
          <p className="text-xl font-bold text-teal-400">
            {employee.total_hours.toFixed(1)}h
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Link
          href={`/admin/personal/${employee.id}`}
          className="btn-secondary flex-1 flex items-center justify-center gap-1.5 text-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Hantera
        </Link>
        <button
          onClick={handleDelete}
          disabled={loading}
          className={`px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            confirming
              ? "bg-red-500 text-white hover:bg-red-600"
              : "btn-danger"
          }`}
        >
          {loading ? "..." : confirming ? "Bekräfta?" : "Ta bort"}
        </button>
        {confirming && (
          <button
            onClick={() => setConfirming(false)}
            className="px-3 py-2 rounded-xl text-sm font-medium btn-secondary"
          >
            Avbryt
          </button>
        )}
      </div>
    </div>
  );
}
