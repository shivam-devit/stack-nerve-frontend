import type { ActivityCategory, AuditOutcome, Bundle, Permission, SecurityAction, UserStatus } from "./types";

/* Every map is keyed by a contract enum, so the compiler flags any value the backend adds. */

export const STATUS: Record<UserStatus, { label: string; tone: "ok" | "info" | "warn" | "neutral" }> = {
  active: { label: "Active", tone: "ok" },
  pending_activation: { label: "Pending activation", tone: "info" },
  suspended: { label: "Suspended", tone: "warn" },
  revoked: { label: "Revoked", tone: "neutral" },
};
export const USER_STATUSES = Object.keys(STATUS) as UserStatus[];

export const BUNDLES: Record<Bundle, { label: string; description: string }> = {
  DATABASE_READ: { label: "Database read", description: "Browse schemas and run read-only queries" },
  DATABASE_WRITE: { label: "Database write", description: "Run write queries and update individual records" },
  BULK_UPDATE: { label: "Bulk updates", description: "Preview and apply multi-row updates" },
  PRODUCTION_WRITE: { label: "Production write access", description: "Allows write bundles to apply in production" },
};

export const PERMISSIONS: Record<Permission, string> = {
  "organization.users.read": "View members",
  "organization.users.manage": "Create, suspend and revoke members",
  "organization.admin.promote": "Promote members to Organization Admin",
  "organization.permissions.manage": "Assign permission bundles",
  "connection.read": "View database connections",
  "connection.manage": "Manage database connections",
  "schema.read": "Browse schemas",
  "query.execute.read": "Run read-only queries",
  "query.execute.write": "Run write queries",
  "data.update": "Update records",
  "data.bulk_update": "Bulk-update records",
  "production.write": "Write in production",
  "audit.read": "View organization audit",
  "platform.organization.create": "Create organizations",
  "platform.organization.read": "View organizations",
  "platform.audit.read_all": "View audit across organizations",
};

export const SECURITY_ACTIONS: Record<SecurityAction, string> = {
  "platform.bootstrap.completed": "Platform bootstrap completed",
  "platform.bootstrap.credential_reissued": "Bootstrap credential reissued",
  "auth.login.password_verified": "Password verified",
  "auth.login.failed": "Sign-in failed",
  "auth.login.throttled": "Sign-in throttled",
  "auth.login.succeeded": "Sign-in succeeded",
  "auth.totp.verification_failed": "Authenticator code failed",
  "auth.totp.replay_rejected": "Reused authenticator code rejected",
  "auth.recovery_code.used": "Recovery code used",
  "auth.totp.enrollment_started": "Authenticator setup started",
  "auth.totp.enrolled": "Authenticator enrolled",
  "auth.ip.denied": "Blocked by IP allowlist",
  "session.created": "Session created",
  "session.expired": "Session expired",
  "session.revoked": "Session revoked",
  "user.created": "Member created",
  "user.activated": "Member activated",
  "user.suspended": "Member suspended",
  "user.reinstated": "Member reinstated",
  "user.revoked": "Member revoked",
  "user.temporary_password_reissued": "Temporary password reissued",
  "user.totp_reset": "Authenticator reset",
  "organization.created": "Organization created",
  "organization.admin.promoted": "Promoted to Organization Admin",
  "permission.granted": "Permission granted",
  "permission.revoked": "Permission revoked",
  "ip_allowlist.changed": "IP allowlist changed",
};
export const SECURITY_ACTION_KEYS = Object.keys(SECURITY_ACTIONS) as SecurityAction[];

export const ACTIVITY: Record<ActivityCategory, string> = {
  "database.schema.viewed": "Schema viewed",
  "database.query.read_executed": "Read query executed",
  "database.query.write_executed": "Write query executed",
  "database.data.updated": "Data updated",
  "database.data.bulk_updated": "Bulk update applied",
  "database.connection.tested": "Connection tested",
  "database.connection.disconnected": "Connection disconnected",
};
export const ACTIVITY_KEYS = Object.keys(ACTIVITY) as ActivityCategory[];

export const OUTCOMES: Record<AuditOutcome, string> = { success: "Success", failure: "Failure", denied: "Denied" };
export const OUTCOME_KEYS = Object.keys(OUTCOMES) as AuditOutcome[];
