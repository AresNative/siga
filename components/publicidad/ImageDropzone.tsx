// components/ImageDropzone.tsx
"use client";
import { useCallback, useState } from "react";
import { UploadCloud } from "lucide-react";

export function ImageDropzone({ onFileSelected }: { onFileSelected: (file: File) => void }) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelected(e.dataTransfer.files[0]);
        }
    }, [onFileSelected]);

    return (
        <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragging ? "border-primary bg-primary/10" : "border-border bg-card"
                }`}
        >
            <UploadCloud className="w-10 h-10 text-muted mb-2" />
            <p className="text-sm text-muted text-center">
                Arrastra una imagen aquí o <span className="text-primary font-semibold">haz clic para explorar</span>
            </p>
            <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onFileSelected(e.target.files[0])}
            />
        </div>
    );
}