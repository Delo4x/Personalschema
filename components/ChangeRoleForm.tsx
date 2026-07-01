"use client";

import { useState } from "react";
import { updateEmployeeRoleAction } from "@/app/admin/actions";
import toast from "react-hot-toast";
import type { WorkRole } from "@/lib/types";

interface Props {
  userId: string;
  currentRole: WorkRole;
}

export default function ChangeRoleForm({ userId, currentRole }: Props) {
  const [role, setRole] = useState<WorkRole>(currentRole);
  const [loading, setLoading] = useState(false);

  async function handleChange(newRole: WorkRole) {
    if (newRole === role) return;
    setLoading(true);
    const result = await updateEmployeeRoleAction(userId, newRole);
    setLoading(false);
    if (result?.error) {
      toast.error("Kunde inte uppdatera rollen.");
    } else {
      setRole(newRole);
      toast.success("Roll uppdaterad!");
    }
  }

  const roles: { value: WorkRole; label: string; color: string }[] = [
    { value: "kokket", label: "Köket", color: "orange" },
    { value: "disken", label: "Disken", color: "blue" },
    { value: "servitor", label: "Servitör", color: "teal" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {roles.map((r) => {
        const isActive = role === r.value;
        const colorMap: Record<string, string> = {
          orange: isActive
            ? "bg-orange-500/25 border-orange-500/50 text-orange-300"
            : "bg-white/3 border-white/10 text-slate-400 hover:border-orange-500/30 hover:text-orange-300",
          blue: isActive
            ? "bg-blue-500/25 border-blue-500/50 text-blue-300"
            : "bg-white/3 border-white/10 text-slate-400 hover:border-blue-500/30 hover:text-blue-300",
          teal: isActive
            ? "bg-teal-500/25 border-teal-500/50 text-teal-300"
            : "bg-white/3 border-white/10 text-slate-400 hover:border-teal-500/30 hover:text-teal-300",
        };
        return (
          <button
            key={r.value}
            onClick={() => handleChange(r.value)}
            disabled={loading}
            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 disabled:opacity-50 ${colorMap[r.color]}`}
          >
            {isActive && <span className="mr-1.5">✓</span>}
            {r.label}
          </button>
        );
      })}
    </div>
  );
}
