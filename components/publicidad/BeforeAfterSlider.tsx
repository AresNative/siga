// components/BeforeAfterSlider.tsx
"use client";
import { useState, useRef } from "react";

export function BeforeAfterSlider({ before, after }: { before: string; after: string }) {
    const [sliderPosition, setSliderPosition] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        setSliderPosition(Math.max(0, Math.min(100, x)));
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setSliderPosition(50)}
            className="relative w-full h-64 overflow-hidden rounded-lg border border-border cursor-ew-resize select-none"
        >
            {/* Imagen "Después" (fondo removido) se muestra como base */}
            <img src={after} alt="Después" className="absolute inset-0 w-full h-full object-contain bg-[url('/checkered-bg.png')] bg-center" />
            {/* Imagen "Antes" se recorta dinámicamente */}
            <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
            >
                <img src={before} alt="Antes" className="absolute inset-0 w-full h-full object-contain" />
            </div>
            {/* Línea y manija del slider */}
            <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
                style={{ left: `${sliderPosition}%` }}
            >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center">
                    <div className="w-3 h-3 bg-primary rounded-full" />
                </div>
            </div>
        </div>
    );
}