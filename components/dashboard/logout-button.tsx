"use client";

import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/auth/actions";

export function LogoutButton() {
    return (
        <form action={logoutAction}>
            <button
                type="submit"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="flex size-12 items-center justify-center text-muted transition-colors duration-200 hover:text-danger"
            >
                <LogOut className="size-5" />
            </button>
        </form>
    );
}