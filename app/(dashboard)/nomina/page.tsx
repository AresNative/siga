import { Suspense } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/require-role";
import { Skeleton } from "@/components/ui/skeleton";

export default function NominaPage() {
    return (
        <Suspense
            fallback={
                <div className="space-y-4 p-6">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full rounded-xl" />
                </div>
            }
        >
            <NominaContent />
        </Suspense>
    );
}

async function NominaContent() {
    // Detiene el prerenderizado aquí: el resto solo corre en request time.
    await connection();

    const { role } = await requireRole(["owner", "admin"]);

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-titles">Nómina</h1>
                <p className="mt-1 text-sm text-muted">
                    Acceso restringido a {role === "owner" ? "propietarios" : "administradores"}.
                </p>
            </header>
            {/* contenido del módulo */}
        </div>
    );
}