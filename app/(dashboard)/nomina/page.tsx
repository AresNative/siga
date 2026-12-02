import { Suspense } from "react";
import { requireRole } from "@/lib/auth/require-role";

export default function NominaPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Verificando acceso…</div>}>
            <NominaContent />
        </Suspense>
    );
}

async function NominaContent() {
    // Solo owner/admin. Si un member entra por URL directa, redirect a /dashboard.
    const { role } = await requireRole(["owner", "admin"]);

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-titles">Nómina</h1>
                <p className="mt-1 text-sm text-muted">
                    Acceso restringido a {role === "owner" ? "propietarios" : "administradores"}.
                </p>
            </header>
            {/* contenido */}
        </div>
    );
}