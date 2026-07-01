import { createAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import Link from "next/link";
import { calcHours, getRoleLabel, getRoleColor } from "@/lib/utils";
import ShiftRow from "@/components/ShiftRow";
import ChangeRoleForm from "@/components/ChangeRoleForm";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import AddShiftPanel from "@/components/AddShiftPanel";
import type { Shift, User } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: employee } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("is_admin", false)
    .single();

  if (!employee) notFound();

  const { data: shifts } = await supabase
    .from("shifts")
    .select("*")
    .eq("user_id", id)
    .order("date", { ascending: true });

  const allShifts = (shifts ?? []) as Shift[];

  const today = new Date().toISOString().split("T")[0];
  const upcomingShifts = allShifts.filter((s) => s.date >= today);
  const pastShifts = allShifts.filter((s) => s.date < today);

  const totalHours = allShifts.reduce(
    (sum, s) => sum + calcHours(s.start_time, s.end_time),
    0
  );
  const upcomingHours = upcomingShifts.reduce(
    (sum, s) => sum + calcHours(s.start_time, s.end_time),
    0
  );

  const emp = employee as User;

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div className="flex items-center gap-3 mb-2">
        <Link
          href="/admin"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">{emp.full_name}</h1>
          <p className="text-slate-400 text-sm">@{emp.username}</p>
        </div>
      </div>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl font-bold text-indigo-300">
              {emp.full_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{emp.full_name}</h2>
              <p className="text-slate-400 text-sm">@{emp.username}</p>
              <span className={`mt-1 text-xs font-semibold px-2.5 py-1 rounded-full inline-block ${getRoleColor(emp.work_role)}`}>
                {getRoleLabel(emp.work_role)}
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4 md:ml-auto">
            <div className="text-center px-4 py-2 bg-white/3 rounded-xl border border-white/8">
              <p className="text-2xl font-bold text-white">{allShifts.length}</p>
              <p className="text-xs text-slate-500">Totalt pass</p>
            </div>
            <div className="text-center px-4 py-2 bg-teal-500/10 rounded-xl border border-teal-500/20">
              <p className="text-2xl font-bold text-teal-400">{totalHours.toFixed(1)}h</p>
              <p className="text-xs text-slate-500">Totala timmar</p>
            </div>
            <div className="text-center px-4 py-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <p className="text-2xl font-bold text-indigo-400">{upcomingShifts.length}</p>
              <p className="text-xs text-slate-500">Kommande pass</p>
            </div>
          </div>
        </div>
      </div>

      {/* Settings row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5">
          <p className="text-sm font-semibold text-slate-400 mb-3">Ändra roll</p>
          <ChangeRoleForm userId={emp.id} currentRole={emp.work_role} />
        </div>
        <div className="card p-5">
          <p className="text-sm font-semibold text-slate-400 mb-3">Kontohantering</p>
          <ChangePasswordForm userId={emp.id} />
        </div>
      </div>

      {/* Add shift */}
      <AddShiftPanel userId={emp.id} />

      {/* Upcoming shifts */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
            Kommande pass ({upcomingShifts.length})
            {upcomingShifts.length > 0 && (
              <span className="text-xs text-teal-400 font-normal">
                {upcomingHours.toFixed(1)}h schemalagt
              </span>
            )}
          </h3>
        </div>

        {upcomingShifts.length === 0 ? (
          <p className="text-slate-500 text-sm py-4 text-center">
            Inga kommande pass. Lägg till ett pass ovan.
          </p>
        ) : (
          <div className="space-y-2">
            {upcomingShifts.map((shift) => (
              <ShiftRow key={shift.id} shift={shift} userId={emp.id} />
            ))}
          </div>
        )}
      </div>

      {/* Past shifts */}
      {pastShifts.length > 0 && (
        <div className="card p-5 space-y-3">
          <h3 className="font-semibold text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-500 inline-block" />
            Passerade pass ({pastShifts.length})
          </h3>
          <div className="space-y-2">
            {pastShifts
              .slice()
              .reverse()
              .map((shift) => (
                <ShiftRow key={shift.id} shift={shift} userId={emp.id} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
