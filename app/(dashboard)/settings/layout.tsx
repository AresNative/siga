import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { SettingsTabs } from "./settings-tabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando…</div>}>
            <SettingsGate>{children}</SettingsGate>
        </Suspense>
    );
}

async function SettingsGate({ children }: { children: React.ReactNode }) {
    await connection();
    const { user, role } = await getSession();
    if (!user) redirect("/login");
    if (!role) redirect("/onboarding");

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-titles">Configuración</h1>
                <p className="mt-1 text-sm text-muted">
                    Administra tu organización, equipo y preferencias personales.
                </p>
            </header>
            <SettingsTabs role={role} />
            {children}
        </div>
    );
}