"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, ShoppingCart, Tag, Users, Gavel } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
    return (
        <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32">
            {/* Fondo decorativo */}
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent-soft/30 via-bg to-bg" />

            <div className="mx-auto max-w-6xl px-6">
                <div className="flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="mb-6 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted shadow-sm"
                    >
                        <span className="flex size-2 rounded-full bg-success" />
                        Nuevo: Módulo de Subastas en tiempo real
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
                        className="max-w-3xl font-[family-name:var(--font-heading)] text-5xl font-bold tracking-tight text-titles sm:text-6xl md:text-7xl"
                    >
                        Gestiona tu empresa <br className="hidden sm:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-fg to-primary">
                            sin límites.
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
                        className="mt-6 max-w-2xl text-lg text-muted sm:text-xl"
                    >
                        Compras, ventas, nómina, subastas y proyectos. Todo en una sola plataforma multi-tenant diseñada para escalar contigo.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
                        className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
                    >
                        <Link
                            href="/register"
                            className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-medium text-primary-contrast transition-shadow hover:shadow-lg"
                        >
                            Comenzar ahora <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href="#demo"
                            className="flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-8 text-sm font-medium text-text transition-colors hover:bg-input"
                        >
                            Ver demostración
                        </Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4, ease: EASE }}
                        className="mt-8 flex items-center gap-6 text-sm text-muted"
                    >
                        <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" /> Sin tarjeta de crédito</span>
                        <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" /> 14 días gratis</span>
                    </motion.div>
                </div>

                {/* Mockup visual */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
                    className="relative mx-auto mt-16 max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
                >
                    <div className="flex h-10 items-center gap-2 border-b border-border bg-bg px-4">
                        <div className="size-3 rounded-full bg-danger/80" />
                        <div className="size-3 rounded-full bg-warning/80" />
                        <div className="size-3 rounded-full bg-success/80" />
                    </div>
                    <div className="relative flex h-[400px] items-center justify-center bg-bg/50 p-8">
                        {/* Representación abstracta del dashboard */}
                        <div className="grid w-full max-w-3xl grid-cols-3 gap-6">
                            <div className="col-span-2 space-y-4">
                                <div className="h-32 rounded-xl border border-border bg-card p-4 shadow-sm">
                                    <div className="h-4 w-24 rounded bg-input" />
                                    <div className="mt-4 flex gap-4">
                                        <div className="size-16 rounded-full border-4 border-primary/20 border-t-primary" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-3 w-full rounded bg-input" />
                                            <div className="h-3 w-2/3 rounded bg-input" />
                                        </div>
                                    </div>
                                </div>
                                <div className="h-48 rounded-xl border border-border bg-card p-4 shadow-sm">
                                    <div className="h-4 w-32 rounded bg-input" />
                                    <div className="mt-4 space-y-3">
                                        <div className="flex items-center gap-3"><ShoppingCart className="size-4 text-muted" /><div className="h-3 w-1/2 rounded bg-input" /></div>
                                        <div className="flex items-center gap-3"><Tag className="size-4 text-muted" /><div className="h-3 w-2/3 rounded bg-input" /></div>
                                        <div className="flex items-center gap-3"><Gavel className="size-4 text-muted" /><div className="h-3 w-1/3 rounded bg-input" /></div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-span-1 rounded-xl border border-border bg-card p-4 shadow-sm">
                                <div className="h-4 w-20 rounded bg-input" />
                                <div className="mt-4 space-y-4">
                                    <div className="flex gap-2"><div className="size-8 rounded-full bg-input" /><div className="h-8 flex-1 rounded bg-input" /></div>
                                    <div className="flex gap-2"><div className="size-8 rounded-full bg-input" /><div className="h-8 flex-1 rounded bg-input" /></div>
                                    <div className="flex gap-2"><div className="size-8 rounded-full bg-input" /><div className="h-8 flex-1 rounded bg-input" /></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}