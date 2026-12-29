// app/(dashboard)/publicidad/layout.tsx
import { PublicidadNav } from "./publicidad-nav";

export default function PublicidadLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="space-y-6">
            <PublicidadNav />
            {children}
        </div>
    );
}