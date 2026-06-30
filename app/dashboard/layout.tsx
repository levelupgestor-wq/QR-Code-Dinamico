import { Sidebar } from "@/components/Sidebar";
import { requireUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  return (
    <div className="app-shell">
      <Sidebar userName={user.name} />
      <main className="main-content">{children}</main>
    </div>
  );
}
