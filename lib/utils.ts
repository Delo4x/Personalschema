import type { WorkRole } from "./types";

export function getRoleLabel(role: WorkRole | string): string {
  const labels: Record<string, string> = {
    kokket: "Köket",
    disken: "Disken",
    servitor: "Servitör",
    admin: "Admin",
  };
  return labels[role] ?? role;
}

export function getRoleColor(role: WorkRole | string): string {
  const colors: Record<string, string> = {
    kokket: "bg-orange-500/20 text-orange-300 border border-orange-500/30",
    disken: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
    servitor: "bg-teal-500/20 text-teal-300 border border-teal-500/30",
  };
  return colors[role] ?? "bg-gray-500/20 text-gray-300";
}

export function getRoleBadgeLight(role: WorkRole | string): string {
  const colors: Record<string, string> = {
    kokket: "bg-orange-100 text-orange-700 border border-orange-200",
    disken: "bg-blue-100 text-blue-700 border border-blue-200",
    servitor: "bg-teal-100 text-teal-700 border border-teal-200",
  };
  return colors[role] ?? "bg-gray-100 text-gray-700";
}

export function calcHours(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return Math.max(0, diff / 60);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("sv-SE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("sv-SE", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
