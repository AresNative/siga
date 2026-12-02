import Link from "next/link";
import { Hero } from "@/components/landing/hero";
import { LocalAreas } from "@/components/landing/local-areas";
import { Features } from "@/components/landing/features";
import { PricingPreview } from "@/components/landing/pricing-preview";

export default function LandingPage() {
    return (
        <>
            <Hero />
            <LocalAreas />
            <Features />
            <PricingPreview />

            {/* CTA final */}
            <section className="bg-primary py-24 text-center text-primary-contrast">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="text-3xl font-bold sm:text-4xl">
                        ¿Listo para transformar tu operación?
                    </h2>
                    <p className="mt-4 text-lg text-primary-contrast/80">
                        Únete a las empresas de Ensenada que ya gestionan todo desde SIGA.
                    </p>
                    <Link
                        href="/register"
                        className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-card px-8 text-sm font-semibold text-primary transition-transform hover:scale-105"
                    >
                        Crear cuenta gratis
                    </Link>
                </div>
            </section>
        </>
    );
}