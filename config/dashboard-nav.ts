import {
  LayoutDashboard,
  ShoppingCart,
  Tag,
  Gavel,
  ClipboardList,
  Users,
  Wallet,
  Megaphone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type TenantRole = "owner" | "admin" | "member";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  /** Si se omite, todos los roles pueden verlo. */
  roles?: TenantRole[];
}

export const DASHBOARD_NAV: DashboardNavItem[] = [
  {
    href: "/dashboard",
    label: "Inicio",
    icon: LayoutDashboard,
  },
  {
    href: "/compras",
    label: "Compras",
    icon: ShoppingCart,
    badge: 4,
    roles: ["owner", "admin", "member"],
  },
  {
    href: "/ventas",
    label: "Ventas",
    icon: Tag,
    roles: ["owner", "admin", "member"],
  },
  {
    href: "/subastas",
    label: "Subastas",
    icon: Gavel,
    roles: ["owner", "admin", "member"],
  },
  {
    href: "/proyectos",
    label: "Proyectos",
    icon: ClipboardList,
    roles: ["owner", "admin", "member"],
  },
  {
    href: "/empleados",
    label: "Empleados",
    icon: Users,
    roles: ["owner", "admin"],
  },
  {
    href: "/nomina",
    label: "Nómina",
    icon: Wallet,
    roles: ["owner", "admin"],
  },
  {
    href: "/publicidad",
    label: "Publicidad",
    icon: Megaphone,
    roles: ["owner", "admin", "member"],
  },
];

export function filterNavByRole(role: TenantRole | null): DashboardNavItem[] {
  if (!role) return [];
  return DASHBOARD_NAV.filter(
    (item) => !item.roles || item.roles.includes(role),
  );
}
