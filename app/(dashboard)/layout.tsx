// app/(dashboard)/layout.tsx
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DASHBOARD_NAV } from "@/config/dashboard-nav";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

    return (
        <DashboardShell
            nav={DASHBOARD_NAV}
            productName="SIGA"
            userName={profile?.full_name ?? user.email ?? "Usuario"}
            onLogout={async () => {
                "use server";
                const s = await createClient();
                await s.auth.signOut();
                redirect("/login");
            }}
        >
            {children}
        </DashboardShell>
    );
}