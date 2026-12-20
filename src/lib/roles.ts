import type { Role } from "./api/types";

/**
 * Landing page per role. Developers have no Phase 2 workspace (developer tools arrive with
 * Phase 3), so they land on their own session and security page.
 */
export const ROLE_HOME: Record<Role, string> = {
  PLATFORM_SUPER_ADMIN: "/platform",
  ORGANIZATION_ADMIN: "/organization",
  DEVELOPER: "/account",
};

export const ROLE_LABEL: Record<Role, string> = {
  PLATFORM_SUPER_ADMIN: "Platform Super Admin",
  ORGANIZATION_ADMIN: "Organization Admin",
  DEVELOPER: "Developer",
};
