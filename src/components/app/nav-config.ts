import type { Role } from "@/lib/api/types";

export type NavIcon = "home" | "overview" | "sliders" | "building" | "history" | "settings" | "users" | "key" | "globe" | "grid" | "shield";
export type NavItem = { href: string; label: string; icon: NavIcon; exact?: boolean };

export const NAV: Record<Role, NavItem[]> = {
  PLATFORM_SUPER_ADMIN: [
    { href: "/platform", label: "Overview", icon: "overview", exact: true },
    { href: "/platform/organizations", label: "Organizations", icon: "building" },
    { href: "/platform/audit", label: "Platform Audit", icon: "history" },
    { href: "/platform/settings", label: "Settings", icon: "sliders" },
  ],
  ORGANIZATION_ADMIN: [
    { href: "/organization", label: "Overview", icon: "overview", exact: true },
    { href: "/organization/members", label: "Members", icon: "users" },
    { href: "/organization/permissions", label: "Roles & Permissions", icon: "key" },
    { href: "/organization/ip-access", label: "IP Access", icon: "globe" },
    { href: "/organization/audit", label: "Security Audit", icon: "history" },
    { href: "/organization/settings", label: "Settings", icon: "sliders" },
  ],
  DEVELOPER: [
    { href: "/workspace", label: "Overview", icon: "overview", exact: true },
    { href: "/workspace/modules", label: "Assigned Modules", icon: "grid" },
    { href: "/account", label: "Account & Security", icon: "shield" },
  ],
};
