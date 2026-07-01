import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/login/actions";
import { calcHours, getRoleLabel, formatDate } from "@/lib/utils";
import type { Shift } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SchemaPage() {
  const { user } = await getSession();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: shifts } = await supabase
    .from("shifts")
    .select("*")
    .eq("user_id", user.id)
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

  const nextShift = upcomingShifts[0] ?? null;

  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-600/5 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="border-b border-white/5 bg-[#0d1120]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
              <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="font-bold text-white">PersonalSchema</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8">
              <div className="w-6 h-6 rounded-full bg-teal-500/30 flex items-center justify-center">
                <span className="text-xs font-bold text-teal-300">
                  {user.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-sm text-slate-300">{user.full_name}</span>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-slate-400 hover:text-white text-sm px-3 py-2 rounded-lg hover:bg-white/5 flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logga ut
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 relative space-y-6">
        {/* Welcome + next shift hero */}
        <div className="card p-6 bg-gradient-to-br from-indigo-600/10 to-teal-600/5 border-indigo-500/20">
          <p className="text-slate-400 text-sm mb-1">Välkommen tillbaka,</p>
          <h1 className="text-2xl font-bold text-white mb-4">{user.full_name}</h1>

          {nextShift ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Nästa pass</p>
                <p className="text-lg font-semibold text-white capitalize">
                  {formatDate(nextShift.date)}
                </p>
                <p className="text-teal-400 font-mono text-sm">
                  {nextShift.start_time.slice(0, 5)} – {nextShift.end_time.slice(0, 5)}
                  <span className="text-slate-500 ml-2">
                    ({calcHours(nextShift.start_time, nextShift.end_time).toFixed(1)}h)
                  </span>
                </p>
              </div>
              <ShiftRoleBadge role={nextShift.work_role} />
            </div>
          ) : (
            <p className="text-slate-500 text-sm">
              Inga kommande pass schemalagda.
            </p>
          )}
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          <StatBox
            value={upcomingShifts.length.toString()}
            label="Kommande pass"
            color="green"
          />
          <StatBox
            value={`${upcomingHours.toFixed(1)}h`}
            label="Kommande timmar"
            color="blue"
          />
          <StatBox
            value={`${totalHours.toFixed(1)}h`}
            label="Totalt (alla pass)"
            color="white"
          />
        </div>

        {/* Upcoming schedule table */}
        {upcomingShifts.length > 0 && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                Mina kommande pass
              </h2>
            </div>
            <div className="divide-y divide-white/5">
              {upcomingShifts.map((shift, i) => (
                <ShiftTableRow key={shift.id} shift={shift} index={i} />
              ))}
            </div>
            <div className="px-5 py-3 bg-white/2 border-t border-white/5 flex justify-between text-sm">
              <span className="text-slate-500">Totalt</span>
              <span className="text-teal-400 font-semibold">
                {upcomingHours.toFixed(1)} timmar
              </span>
            </div>
          </div>
        )}

        {/* Past shifts */}
        {pastShifts.length > 0 && (
          <div className="card overflow-hidden opacity-70">
            <div className="px-5 py-4 border-b border-white/5">
              <h2 className="font-semibold text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                Tidigare pass
              </h2>
            </div>
            <div className="divide-y divide-white/5">
              {pastShifts
                .slice()
                .reverse()
                .slice(0, 10)
                .map((shift, i) => (
                  <ShiftTableRow key={shift.id} shift={shift} index={i} past />
                ))}
            </div>
          </div>
        )}

        {allShifts.length === 0 && (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-700/30 border border-slate-600/20 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">Inga pass schemalagda</h3>
            <p className="text-slate-500 text-sm">
              Din chef har inte lagt in några pass ännu.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function ShiftTableRow({
  shift,
  index,
  past = false,
}: {
  shift: Shift;
  index: number;
  past?: boolean;
}) {
  const hours = calcHours(shift.start_time, shift.end_time);

  const roleBg: Record<string, string> = {
    kokket: "bg-orange-500/15 text-orange-300 border-orange-500/25",
    disken: "bg-blue-500/15 text-blue-300 border-blue-500/25",
    servitor: "bg-teal-500/15 text-teal-300 border-teal-500/25",
  };

  const rowBg = past
    ? "bg-transparent"
    : index % 2 === 0
    ? "bg-white/2"
    : "bg-transparent";

  return (
    <div className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 ${rowBg}`}>
      {/* Date */}
      <div className="sm:w-48 shrink-0">
        <p className={`text-sm font-semibold capitalize ${past ? "text-slate-500" : "text-white"}`}>
          {formatDate(shift.date)}
        </p>
      </div>

      {/* Times */}
      <div className="flex items-center gap-2 sm:w-28 shrink-0">
        <span className={`text-sm font-mono ${past ? "text-slate-500" : "text-slate-300"}`}>
          {shift.start_time.slice(0, 5)}
        </span>
        <span className="text-slate-600 text-xs">–</span>
        <span className={`text-sm font-mono ${past ? "text-slate-500" : "text-slate-300"}`}>
          {shift.end_time.slice(0, 5)}
        </span>
      </div>

      {/* Hours badge */}
      <div className="sm:w-14 shrink-0">
        <span className={`text-sm font-bold ${past ? "text-slate-600" : "text-green-400"}`}>
          {hours.toFixed(1)}h
        </span>
      </div>

      {/* Role badge */}
      <div className="flex-1">
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border inline-block ${roleBg[shift.work_role]}`}
        >
          {getRoleLabel(shift.work_role)}
        </span>
        {shift.notes && (
          <span className="ml-2 text-xs text-slate-500 italic">{shift.notes}</span>
        )}
      </div>

      {/* Red/green indicator */}
      <div className="shrink-0">
        {!past ? (
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
        ) : (
          <span className="w-2 h-2 rounded-full bg-slate-600 inline-block" />
        )}
      </div>
    </div>
  );
}

function ShiftRoleBadge({ role }: { role: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    kokket: { label: "Köket", cls: "bg-orange-500/20 border-orange-500/40 text-orange-300" },
    disken: { label: "Disken", cls: "bg-blue-500/20 border-blue-500/40 text-blue-300" },
    servitor: { label: "Servitör", cls: "bg-teal-500/20 border-teal-500/40 text-teal-300" },
  };
  const { label, cls } = map[role] ?? { label: role, cls: "bg-white/10 text-slate-300 border-white/20" };
  return (
    <span className={`text-sm font-semibold px-4 py-2 rounded-xl border ${cls}`}>
      {label}
    </span>
  );
}

function StatBox({
  value,
  label,
  color,
}: {
  value: string;
  label: string;
  color: "green" | "blue" | "red" | "white";
}) {
  const cls = {
    green: "text-green-400",
    blue: "text-blue-400",
    red: "text-red-400",
    white: "text-white",
  }[color];

  return (
    <div className="card p-4 text-center">
      <p className={`text-2xl font-bold ${cls}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  );
}
