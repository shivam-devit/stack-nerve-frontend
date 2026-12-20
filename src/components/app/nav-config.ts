import type { Role } from "@/lib/api/types";

export type NavIcon = "home" | "building" | "history" | "shield" | "users" | "database";
export type NavItem = { href: string; label: string; icon: NavIcon; exact?: boolean };
/** Shown disabled so admins know what is coming; never links anywhere. */
export type UpcomingItem = { label: string; icon: NavIcon };

const ACCOUNT: NavItem = { href: "/account", label: "Session & security", icon: "shield" };

export const NAV: Record<Role, NavItem[]> = {
  PLATFORM_SUPER_ADMIN: [
    { href: "/platform", label: "Overview", icon: "home", exact: true },
    { href: "/platform/organizations", label: "Organizations", icon: "building" },
    { href: "/platform/audit", label: "Audit", icon: "history" },
    ACCOUNT,
  ],
  ORGANIZATION_ADMIN: [
    { href: "/organization", label: "Overview", icon: "home", exact: true },
    { href: "/organization/audit", label: "Audit", icon: "history" },
    ACCOUNT,
  ],
  DEVELOPER: [ACCOUNT],
};

export const UPCOMING: Partial<Record<Role, UpcomingItem[]>> = {
  ORGANIZATION_ADMIN: [
    { label: "Developers & access", icon: "users" },
    { label: "Databases", icon: "database" },
  ],
};
