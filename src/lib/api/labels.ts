import type { ActivityCategory, ActivityEvent, AuditOutcome, SecurityAction, UserStatus } from "./types";

/* Every map is keyed by a contract enum, so the compiler flags any value the backend adds. */

export const STATUS: Record<UserStatus, { label: string; tone: "ok" | "info" | "warn" | "neutral" }> = {
  active: { label: "Active", tone: "ok" },
  pending_activation: { label: "Pending activation", tone: "info" },
  suspended: { label: "Suspended", tone: "warn" },
  revoked: { label: "Revoked", tone: "neutral" },
};
/** Wording from the approved Phase 2 design. */
export const SECURITY_ACTIONS: Record<SecurityAction, string> = {
  "auth.login.succeeded": "Signed in",
  "auth.login.failed": "Sign-in failed",
  "auth.login.throttled": "Sign-in throttled",
  "auth.login.password_verified": "Password verified",
  "auth.totp.verification_failed": "Authenticator code rejected",
  "auth.totp.replay_rejected": "Reused authenticator code rejected",
  "auth.recovery_code.used": "Recovery code used",
  "auth.totp.enrollment_started": "Authenticator setup started",
  "auth.totp.enrolled": "Authenticator enrolled",
  "auth.ip.denied": "Blocked by IP allowlist",
  "session.created": "Session started",
  "session.expired": "Session expired",
  "session.revoked": "Session ended",
  "user.created": "User created",
  "user.activated": "Account activated",
  "user.suspended": "User suspended",
  "user.reinstated": "User reinstated",
  "user.revoked": "User revoked",
  "user.temporary_password_reissued": "Temporary password reissued",
  "user.totp_reset": "Authenticator reset",
  "organization.created": "Organization created",
  "organization.admin.promoted": "Promoted to Organization Admin",
  "permission.granted": "Permission granted",
  "permission.revoked": "Permission revoked",
  "ip_allowlist.changed": "IP allowlist changed",
  "platform.bootstrap.completed": "Platform bootstrapped",
  "platform.bootstrap.credential_reissued": "Bootstrap password reissued",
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
export type ActivityResult = ActivityEvent["result"];
export const RESULTS: Record<ActivityResult, string> = { ...OUTCOMES, cancelled: "Cancelled" };

/** Readable names for keys of the bounded `details` map; unknown keys are shown as they are. */
export const DETAIL_LABEL: Record<string, string> = {
  stage: "Stage",
  channel: "Second factor",
  flow: "Flow",
  entries: "Entries now",
  previous_entries: "Entries before",
  bundle: "Bundle",
  scope_type: "Scope",
  user_id: "For user",
  previous_status: "Previous status",
  reason: "Reason",
  role: "Role",
  initial_access: "Initial access",
  slug: "Slug",
  from_role: "From role",
  to_role: "To role",
  attempt: "Attempt",
  remaining: "Remaining",
  next_step: "Next step",
  status: "Status",
};
export const OUTCOME_KEYS = Object.keys(OUTCOMES) as AuditOutcome[];
