import { ensureClinic } from "@/lib/actions/clinic";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const clinic = await ensureClinic();

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar
        clinicName={clinic?.name ?? "Minha Clínica"}
        userEmail={user.email ?? ""}
      />

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 bg-slate-50/50 overflow-y-auto">
        {/* Degradê sutil no topo para profundidade */}
        <div className="h-2 w-full bg-gradient-to-b from-slate-200/50 to-transparent"></div>
        <div className="max-w-7xl mx-auto p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
