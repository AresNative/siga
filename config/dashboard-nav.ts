import {
  LayoutDashboard,
  ShoppingCart,
  Tag,
  ClipboardList,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export const DASHBOARD_NAV: DashboardNavItem[] = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/compras", label: "Compras", icon: ShoppingCart, badge: 4 },
  { href: "/ventas", label: "Ventas", icon: Tag },
  { href: "/proyectos", label: "Proyectos", icon: ClipboardList },
  { href: "/empleados", label: "Empleados", icon: Users },
  { href: "/nomina", label: "Nómina", icon: Wallet },
];
