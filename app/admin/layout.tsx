import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminNavbar from "@/components/AdminNavbar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAdmin } = await getSession();

  if (!user) {
    redirect("/login");
  }

  if (!isAdmin) {
    redirect("/schema");
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      <AdminNavbar adminName={user.full_name} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
