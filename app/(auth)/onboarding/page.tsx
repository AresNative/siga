// app/(auth)/onboarding/page.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./onboarding-form";

export default function OnboardingPage() {
    return (
        <Suspense fallback={<p className="p-8 text-sm text-muted">Cargando…</p>}>
            <OnboardingGate />
        </Suspense>
    );
}

async function OnboardingGate() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: memberships } = await supabase
        .from("memberships")
        .select("tenant_id")
        .eq("user_id", user.id)
        .limit(1);

    if (memberships && memberships.length > 0) redirect("/dashboard");

    return <OnboardingForm />;
}