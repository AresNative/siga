// components/dashboard/progress-donut.tsx
"use client";

import { motion, useReducedMotion } from "motion/react";

export function ProgressDonut({ value, label }: { value: number; label: string }) {
    const reduced = useReducedMotion();
    const r = 54;
    const circumference = 2 * Math.PI * r;

    return (
        <div className="relative flex size-36 items-center justify-center">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                <circle cx="60" cy="60" r={r} fill="none" stroke="var(--input-bg)" strokeWidth="10" />
                <motion.circle
                    cx="60"
                    cy="60"
                    r={r}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
                    transition={reduced ? { duration: 0 } : { duration: 1, ease: [0.16, 1, 0.3, 1] }}
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-semibold text-text">{value}%</span>
                <span className="text-xs text-muted">{label}</span>
            </div>
        </div>
    );
}