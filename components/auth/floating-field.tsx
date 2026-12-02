// components/auth/floating-field.tsx
"use client";

import { useId, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Eye, EyeOff } from "lucide-react";

interface FloatingFieldProps {
    label: string;
    name: string;
    type?: "text" | "email" | "password";
    icon?: LucideIcon;
    placeholder?: string;
    defaultValue?: string;
    error?: string;
    valid?: boolean;
    required?: boolean;
    autoComplete?: string;
}

export function FloatingField({
    label,
    name,
    type = "text",
    icon: Icon,
    placeholder,
    defaultValue,
    error,
    valid,
    required,
    autoComplete,
}: FloatingFieldProps) {
    const id = useId();
    const [show, setShow] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword ? (show ? "text" : "password") : type;

    const stateRing = error
        ? "ring-2 ring-danger"
        : valid
            ? "ring-2 ring-success"
            : "focus-within:ring-2 focus-within:ring-accent";

    return (
        <div className="mb-4">
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-muted">
                {label}
            </label>
            <div
                className={`flex h-12 items-center gap-2 rounded-md bg-input px-4 outline-none transition-shadow duration-200 ${stateRing}`}
            >
                <input
                    id={id}
                    name={name}
                    type={inputType}
                    defaultValue={defaultValue}
                    placeholder={placeholder}
                    required={required}
                    autoComplete={autoComplete}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="h-full flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted"
                />
                {isPassword ? (
                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                        className="text-muted hover:text-text"
                    >
                        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                ) : (
                    Icon && <Icon className="size-4 text-muted" aria-hidden />
                )}
            </div>
            {error && (
                <p id={`${id}-error`} className="mt-1 text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}