import { Suspense } from "react";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { PreferenciasForm } from "./preferencias-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function PreferenciasPage() {
    return (
        <Suspense
            fallback={
                <div className="space-y-4 p-6">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full rounded-xl" />
                </div>
            }
        >
            <PrefData />
        </Suspense>
    );
}

async function PrefData() {
    await connection();
    const { user } = await getSession();
    if (!user) return null;

    const supabase = await createClient();
    const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .single();

    return (
        <PreferenciasForm
            email={user.email ?? ""}
            profile={profile ?? { full_name: null, avatar_url: null }}
        />
    );
}