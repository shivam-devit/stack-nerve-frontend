import type { Problem } from "./types";

/** Codes the contract documents. Anything else is shown as a generic failure. */
export type ProblemCode =
  | "invalid_credentials"
  | "unauthenticated"
  | "forbidden"
  | "csrf_failed"
  | "ip_not_allowed"
  | "not_found"
  | "username_taken"
  | "organization_slug_taken"
  | "last_organization_admin"
  | "member_not_eligible"
  | "organization_has_active_admin"
  | "grant_exists"
  | "idempotent_request_already_processed"
  | "idempotency_key_reused"
  | "validation_failed"
  | "scope_not_available"
  | "too_many_attempts"
  | "idempotency_key_required";

/** Network failure or a response that is not RFC 9457 problem details. */
export const API_UNREACHABLE = "api_unreachable";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: ReadonlyArray<{ field: string; message: string }>;
  readonly resourceId: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(status: number, code: string, title: string, problem?: Partial<Problem>, retryAfter?: number) {
    super(title);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = problem?.errors ?? [];
    this.resourceId = problem?.resource_id;
    this.retryAfterSeconds = retryAfter;
  }

  is(code: ProblemCode | typeof API_UNREACHABLE): boolean {
    return this.code === code;
  }

  fieldError(field: string): string | undefined {
    return this.fieldErrors.find((e) => e.field === field)?.message;
  }
}

function isProblem(value: unknown): value is Problem {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof (value as { code: unknown }).code === "string" &&
    "status" in value
  );
}

export async function toApiError(response: Response): Promise<ApiError> {
  const retryHeader = response.headers.get("retry-after");
  const retryAfter = retryHeader && /^\d+$/.test(retryHeader) ? Number(retryHeader) : undefined;
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (isProblem(body)) {
    return new ApiError(response.status, body.code, body.title, body, retryAfter);
  }
  // A non-problem error (e.g. a proxy 502 when the backend is down) is treated as unreachable.
  return new ApiError(response.status, API_UNREACHABLE, `Unexpected ${response.status} response`);
}

export function unreachable(): ApiError {
  return new ApiError(0, API_UNREACHABLE, "The StackNerve API could not be reached");
}

function formatWait(seconds: number): string {
  return seconds < 90 ? `${seconds} s` : `${Math.ceil(seconds / 60)} min`;
}

/** One plain-language sentence per documented code. */
export function describeError(error: ApiError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Those details didn't match. Check them and try again.";
    case "unauthenticated":
      return "Your session has ended. Sign in again to continue.";
    case "forbidden":
      return "You don't have permission to do this.";
    case "csrf_failed":
      return "This page is out of date. Reload it and try again.";
    case "ip_not_allowed":
      return "Your network address isn't on your allowlist.";
    case "not_found":
      return "This item no longer exists, or you can't see it.";
    case "username_taken":
      return "That username is already in use. Choose another.";
    case "organization_slug_taken":
      return "That organization slug is already in use. Choose another.";
    case "last_organization_admin":
      return "This is the organization's last active Organization Admin. Promote another member first.";
    case "member_not_eligible":
      return "This member's current status doesn't allow that action.";
    case "organization_has_active_admin":
      return "This organization already has an active Organization Admin, so only its own admins can manage member credentials.";
    case "grant_exists":
      return "This permission is already granted.";
    case "idempotent_request_already_processed":
      return "This request was already completed. Refresh to see the result.";
    case "idempotency_key_reused":
      return "This request conflicts with an earlier one. Start again.";
    case "validation_failed":
      return "Some details need attention.";
    case "scope_not_available":
      return "That scope isn't available yet. Only organization-wide grants are supported.";
    case "too_many_attempts":
      return error.retryAfterSeconds
        ? `Too many attempts. Try again in ${formatWait(error.retryAfterSeconds)}.`
        : "Too many attempts. Wait a few minutes and try again.";
    case API_UNREACHABLE:
      return "StackNerve can't reach its API right now. Try again shortly.";
    default:
      return error.message || "Something went wrong.";
  }
}
