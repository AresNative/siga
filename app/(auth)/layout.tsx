import { PublicNavbar } from "@/components/landing/public-navbar";
import { Footer } from "@/components/landing/footer";

export default function LandingLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col bg-bg">
            <PublicNavbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}