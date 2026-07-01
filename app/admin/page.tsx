import { createAdminClient } from "@/lib/supabase/admin";
import { calcHours } from "@/lib/utils";
import CreateEmployeeModal from "@/components/CreateEmployeeModal";
import EmployeeCard from "@/components/EmployeeCard";
import type { User, Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = createAdminClient();

  const { data: employees } = await supabase
    .from("profiles")
    .select("*")
    .eq("is_admin", false)
    .order("full_name");

  const { data: allShifts } = await supabase
    .from("shifts")
    .select("user_id, start_time, end_time");

  type EmpWithStats = User & { shift_count: number; total_hours: number };

  const employeesWithStats: EmpWithStats[] = ((employees ?? []) as User[]).map((emp) => {
    const empShifts = ((allShifts ?? []) as Pick<Shift, "user_id" | "start_time" | "end_time">[])
      .filter((s) => s.user_id === emp.id);
    const total_hours = empShifts.reduce(
      (sum: number, s) => sum + calcHours(s.start_time, s.end_time),
      0
    );
    return { ...emp, shift_count: empShifts.length, total_hours };
  });

  const totalStaff = employeesWithStats.length;
  const totalHours = employeesWithStats.reduce((sum: number, e) => sum + e.total_hours, 0);
  const totalShifts = employeesWithStats.reduce((sum: number, e) => sum + e.shift_count, 0);

  const roleCount = {
    kokket: employeesWithStats.filter((e) => e.work_role === "kokket").length,
    disken: employeesWithStats.filter((e) => e.work_role === "disken").length,
    servitor: employeesWithStats.filter((e) => e.work_role === "servitor").length,
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Personalöversikt</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Hantera din restaurangpersonal och scheman
          </p>
        </div>
        <CreateEmployeeModal />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Anställda" value={totalStaff} icon="👥" color="indigo" />
        <StatCard label="Schemalagda pass" value={totalShifts} icon="📅" color="blue" />
        <StatCard label="Totala timmar" value={`${totalHours.toFixed(0)}h`} icon="⏱️" color="teal" />
        <div className="card p-4">
          <p className="text-xs text-slate-500 mb-2">Fördelning</p>
          <div className="space-y-1.5">
            <RoleBar label="Köket" count={roleCount.kokket} total={totalStaff} color="orange" />
            <RoleBar label="Disken" count={roleCount.disken} total={totalStaff} color="blue" />
            <RoleBar label="Servitör" count={roleCount.servitor} total={totalStaff} color="teal" />
          </div>
        </div>
      </div>

      {/* Employee grid */}
      {employeesWithStats.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 className="text-white font-semibold mb-2">Ingen personal ännu</h3>
          <p className="text-slate-400 text-sm">
            Klicka på &quot;Lägg till medarbetare&quot; för att komma igång.
          </p>
        </div>
      ) : (
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Personal ({totalStaff})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {employeesWithStats.map((emp) => (
              <EmployeeCard key={emp.id} employee={emp} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}) {
  const colors: Record<string, string> = {
    indigo: "bg-indigo-500/10 border-indigo-500/20",
    blue: "bg-blue-500/10 border-blue-500/20",
    teal: "bg-teal-500/10 border-teal-500/20",
  };
  return (
    <div className={`card p-4 border ${colors[color]}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-slate-500">{label}</p>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function RoleBar({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  const barColors: Record<string, string> = {
    orange: "bg-orange-500",
    blue: "bg-blue-500",
    teal: "bg-teal-500",
  };
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500 w-14 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColors[color]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-slate-400 w-4 text-right">{count}</span>
    </div>
  );
}
