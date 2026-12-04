import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

async function CopyrightYear() {
    // Fuerza request time: aquí sí puede leer la fecha actual.
    await connection();
    return <>{new Date().getFullYear()}</>;
}

export function Footer() {
    return (
        <footer className="border-t border-border bg-card py-12">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 sm:flex-row">
                <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-contrast">
                        <img src="/favicon.svg" alt="Siga" className="size-6 text-text" aria-hidden />
                    </span>
                    <span className="text-lg font-bold text-text">SIGA</span>
                </div>

                <p className="text-sm text-muted">
                    ©{" "}
                    <Suspense fallback="2025">
                        <CopyrightYear />
                    </Suspense>{" "}
                    SIGA SaaS. Todos los derechos reservados.
                </p>

                <div className="flex gap-6 text-sm text-muted">
                    <Link href="/terms" className="hover:text-text">Términos</Link>
                    <Link href="/privacy" className="hover:text-text">Privacidad</Link>
                    <Link href="/login" className="hover:text-text">Acceder</Link>
                </div>
            </div>
        </footer>
    );
}