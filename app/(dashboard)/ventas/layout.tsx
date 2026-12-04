import { VentasNav } from "./ventas-nav";

export default function VentasLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="space-y-6">
            <VentasNav />
            {children}
        </div>
    );
}