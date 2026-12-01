// config/dashboard-nav.ts
import {
  LayoutDashboard,
  ShoppingCart,
  Tag,
  Gavel,
  ClipboardList,
  Users,
  Wallet,
} from "lucide-react";
import type { DashboardNavItem } from "@/components/dashboard/dashboard-shell";

export const DASHBOARD_NAV: DashboardNavItem[] = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/compras", label: "Compras", icon: ShoppingCart },
  { href: "/ventas", label: "Ventas", icon: Tag },
  { href: "/subastas", label: "Subastas", icon: Gavel },
  { href: "/proyectos", label: "Proyectos", icon: ClipboardList },
  { href: "/empleados", label: "Empleados", icon: Users },
  { href: "/nomina", label: "Nómina", icon: Wallet },
];
