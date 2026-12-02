import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getSession } from "@/lib/auth/session";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense fallback={<div className="min-h-screen bg-bg" aria-busy="true" />}>
            <DashboardGate>{children}</DashboardGate>
        </Suspense>
    );
}

async function DashboardGate({ children }: { children: React.ReactNode }) {
    // Detiene el prerenderizado aquí: el resto solo corre en request time.
    await connection();

    const { user, profile } = await getSession();
    if (!user) redirect("/login");

    return (
        <DashboardShell
            productName="SIGA"
            userName={profile?.full_name ?? user.email ?? "Usuario"}
            avatarUrl={profile?.avatar_url ?? undefined}
        >
            {children}
        </DashboardShell>
    );
}