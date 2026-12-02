import Link from "next/link";
import { ComprasNav } from "./compras-nav";

export default function ComprasLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="space-y-6">
            <ComprasNav />
            {children}
        </div>
    );
}