"use client";

import { motion, useReducedMotion } from "motion/react";

export function ProgressDonut({
    value,
    label,
    sublabel,
    size = 160,
}: {
    value: number;
    label: string;
    sublabel?: string;
    size?: number;
}) {
    const reduced = useReducedMotion();
    const r = 54;
    const circumference = 2 * Math.PI * r;

    return (
        <div className="relative flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                    <circle cx="60" cy="60" r={r} fill="none" stroke="var(--input-bg)" strokeWidth="8" />
                    <motion.circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
                        transition={reduced ? { duration: 0 } : { duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-semibold text-text">{value}%</span>
                    <span className="text-xs text-muted">{label}</span>
                </div>
            </div>
            {sublabel && (
                <span className="mt-2 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success">
                    {sublabel}
                </span>
            )}
        </div>
    );
}