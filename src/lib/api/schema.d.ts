// Generated from stack-nerve-backend/api/openapi.yaml by scripts/generate-api-types.mjs. Do not edit.
export interface paths {
    "/health/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Liveness probe */
        get: operations["getLiveness"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health/ready": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Readiness probe (bounded platform database check) */
        get: operations["getReadiness"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Step 1 - username and password (permanent or temporary)
         * @description Verifies the password. Never creates a session. Returns a short-lived flow token for
         *     the next step: `totp` (normal login) or `totp_enrollment` (first activation with a
         *     temporary password, or re-enrollment after an administrator TOTP reset).
         *     A temporary password is consumed on first successful use.
         *     All credential failures return the same generic `401 invalid_credentials`.
         */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login/totp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Step 2 - TOTP code or one-time recovery code; issues the session
         * @description Accepts exactly one of `code` (RFC 6238, 6 digits) or `recovery_code`. A TOTP time
         *     step can be used only once (replay protection). On success sets the HttpOnly session
         *     cookie and returns the CSRF token. Creating a fourth concurrent session revokes the
         *     oldest active one.
         */
        post: operations["loginTotp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/enrollment/totp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Generate a TOTP secret, QR code and recovery codes (shown once)
         * @description Calling again within the same flow replaces the previous secret and codes.
         */
        post: operations["startTotpEnrollment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/enrollment/totp/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Verify the authenticator code
         * @description For onboarding the next step is `set_password`. For re-enrollment after an
         *     administrator TOTP reset the new factor is activated immediately and the next step is `login`.
         */
        post: operations["verifyTotpEnrollment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/enrollment/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Set the permanent password and activate the account
         * @description Requires a verified TOTP enrollment in the same onboarding flow. Next step is a normal `login`.
         */
        post: operations["setPermanentPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Current principal, effective organization-level permissions and authoritative expiry */
        get: operations["getCurrentSession"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Revoke the current session */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The caller's active sessions (at most 3) */
        get: operations["listOwnSessions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revoke one of the caller's sessions */
        delete: operations["revokeOwnSession"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/authorization/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fixed roles, permissions and developer permission bundles */
        get: operations["getPermissionCatalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/organizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all organizations (metadata and member counts only) */
        get: operations["listOrganizations"];
        put?: never;
        /**
         * Create an organization and provision its initial Organization Admin
         * @description Requires `platform.organization.create`. The temporary password is returned only in this response.
         */
        post: operations["createOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/organizations/{organization_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOrganization"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/organizations/{organization_id}/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read-only list of an organization's users (no management operations exist for Super Admin) */
        get: operations["listOrganizationUsersReadOnly"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/organizations/{organization_id}/initial-admin/temporary-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reissue the temporary password of a never-activated initial Organization Admin
         * @description Recovery for an organization whose initial Organization Admin never activated (lost or expired
         *     temporary password). Allowed only while the organization has no active Organization Admin; once
         *     one exists, member credentials are managed only by the organization (`organization_has_active_admin`).
         *     The target is the organization's never-activated Organization Admin (`member_not_eligible` if none).
         *     The previous temporary password and any open onboarding flow stop working. Audited as
         *     `user.temporary_password_reissued` with `reason=initial_admin_not_activated` in the organization's
         *     stream. Requires `platform.organization.create`.
         */
        post: operations["reissueInitialAdminTemporaryPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/audit/security-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Security and administration audit metadata across all organizations (PlatformAuditScope) */
        get: operations["listPlatformSecurityEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform/audit/database-activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Database activity audit metadata across all organizations (PlatformAuditScope) */
        get: operations["listPlatformDatabaseActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOwnOrganization"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Requires `organization.users.read`. */
        get: operations["listMembers"];
        put?: never;
        /**
         * Provision a Developer or Organization Admin with a one-time temporary password
         * @description Requires `organization.users.manage`; creating an ORGANIZATION_ADMIN additionally requires
         *     `organization.admin.promote`. PLATFORM_SUPER_ADMIN cannot be granted.
         */
        post: operations["createMember"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMember"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/promote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Promote an eligible (active or pending) Developer to Organization Admin */
        post: operations["promoteMember"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Suspend a member and revoke their sessions (refused for the last Organization Admin) */
        post: operations["suspendMember"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/reinstate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Lift a suspension (back to active, or pending_activation if never activated) */
        post: operations["reinstateMember"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Permanently revoke a member (refused for the last Organization Admin) */
        post: operations["revokeMember"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/temporary-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Issue a new temporary password for a member still pending activation */
        post: operations["reissueTemporaryPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/totp-reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Audited administrator-assisted TOTP reset
         * @description Clears the member's authenticator and recovery codes and revokes their sessions. Their next login requires TOTP re-enrollment. The permanent password is unchanged and never visible.
         */
        post: operations["resetMemberTotp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/ip-allowlist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMemberIpAllowlist"];
        /** Replace the member's allowed source addresses / CIDR ranges */
        put: operations["replaceMemberIpAllowlist"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listMemberGrants"];
        put?: never;
        /**
         * Grant a fixed permission bundle at a scope
         * @description Requires `organization.permissions.manage`. Until projects, environments and database
         *     connections exist, only `organization` scope is accepted (`422 scope_not_available`).
         */
        post: operations["createMemberGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/members/{user_id}/grants/{grant_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["revokeMemberGrant"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/audit/security-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Requires `audit.read`. Own organization only. */
        get: operations["listOrganizationSecurityEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organization/audit/database-activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Requires `audit.read`. Own organization only. */
        get: operations["listOrganizationDatabaseActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        LivenessResponse: {
            /** @constant */
            status: "ok";
        };
        ReadinessResponse: {
            /** @enum {string} */
            status: "ready" | "not_ready";
            checks: {
                /** @enum {string} */
                database: "up" | "down";
            };
        };
        Problem: {
            /** @example about:blank */
            type: string;
            title: string;
            status: number;
            /** @description Stable machine-readable error code. */
            code: string;
            errors?: {
                field: string;
                message: string;
            }[];
            /** Format: uuid */
            resource_id?: string;
        };
        /** @description Lowercased on input. Globally unique login identifier. */
        Username: string;
        DisplayName: string;
        /** @enum {string} */
        Role: "PLATFORM_SUPER_ADMIN" | "ORGANIZATION_ADMIN" | "DEVELOPER";
        /**
         * @description Roles an Organization Admin may assign. PLATFORM_SUPER_ADMIN is never assignable.
         * @enum {string}
         */
        OrganizationRole: "ORGANIZATION_ADMIN" | "DEVELOPER";
        /** @enum {string} */
        UserStatus: "pending_activation" | "active" | "suspended" | "revoked";
        /** @enum {string} */
        Permission: "organization.users.read" | "organization.users.manage" | "organization.admin.promote" | "organization.permissions.manage" | "connection.read" | "connection.manage" | "schema.read" | "query.execute.read" | "query.execute.write" | "data.update" | "data.bulk_update" | "production.write" | "audit.read" | "platform.organization.create" | "platform.organization.read" | "platform.audit.read_all";
        /** @enum {string} */
        Bundle: "DATABASE_READ" | "DATABASE_WRITE" | "BULK_UPDATE" | "PRODUCTION_WRITE";
        LoginRequest: {
            username: string;
            /** Format: password */
            password: string;
        };
        FlowTokenRequest: {
            flow_token: string;
        };
        FlowStepResponse: {
            /** @enum {string} */
            next_step: "totp" | "totp_enrollment";
            /** @description Single-purpose */
            flow_token: string;
            /** Format: date-time */
            flow_expires_at: string;
        };
        LoginTotpRequest: {
            flow_token: string;
            code?: string;
            recovery_code?: string;
        };
        VerifyTotpRequest: {
            flow_token: string;
            code: string;
        };
        SetPasswordRequest: {
            flow_token: string;
            /** Format: password */
            new_password: string;
            /** Format: password */
            confirm_password: string;
        };
        NextStepResponse: {
            /** @enum {string} */
            next_step: "set_password" | "login";
        };
        TotpEnrollment: {
            /** @description otpauth://totp/... (SHA1, 6 digits, 30 s): Google Authenticator compatible */
            otpauth_uri: string;
            /** @description Base32 secret for manual entry. */
            secret: string;
            /** @description SVG image of the otpauth URI. */
            qr_svg: string;
            recovery_codes: string[];
        };
        LoginResult: {
            csrf_token: string;
            session: components["schemas"]["CurrentSession"];
        };
        CurrentSession: {
            /** Format: uuid */
            session_id: string;
            user: components["schemas"]["SessionUser"];
            /**
             * Format: date-time
             * @description Absolute expiry (created + 120 min).
             */
            expires_at: string;
            /**
             * Format: date-time
             * @description Last activity + 30 min. Authoritative; clients must not extend it.
             */
            idle_expires_at: string;
            /** @description Effective permissions at the caller's own organization (or platform) scope. */
            permissions: components["schemas"]["Permission"][];
        };
        SessionUser: {
            /** Format: uuid */
            id: string;
            username: components["schemas"]["Username"];
            display_name: string;
            role: components["schemas"]["Role"];
            /** Format: uuid */
            organization_id?: string | null;
        };
        SessionSummary: {
            /** Format: uuid */
            id: string;
            source_ip?: string | null;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            last_seen_at: string;
            /** Format: date-time */
            expires_at: string;
            current: boolean;
        };
        PermissionCatalog: {
            permissions: components["schemas"]["Permission"][];
            roles: {
                role: components["schemas"]["Role"];
                permissions: components["schemas"]["Permission"][];
            }[];
            bundles: {
                bundle: components["schemas"]["Bundle"];
                permissions: components["schemas"]["Permission"][];
            }[];
        };
        CreateOrganizationRequest: {
            slug: string;
            name: string;
            initial_admin: {
                username: components["schemas"]["Username"];
                display_name: components["schemas"]["DisplayName"];
            };
        };
        Organization: {
            /** Format: uuid */
            id: string;
            slug: string;
            name: string;
            /** Format: date-time */
            created_at: string;
        };
        OrganizationSummary: components["schemas"]["Organization"] & {
            /** @description Non-revoked members. */
            member_count: number;
            active_admin_count: number;
        };
        OrganizationPage: {
            items: components["schemas"]["OrganizationSummary"][];
            next_cursor: string | null;
        };
        TemporaryCredential: {
            /** @description Shown once. Single use. Only its hash is stored. */
            temporary_password: string;
            /** Format: date-time */
            expires_at: string;
        };
        InitialAdminCredential: {
            member: components["schemas"]["Member"];
            credential: components["schemas"]["TemporaryCredential"];
        };
        OrganizationCreated: {
            organization: components["schemas"]["Organization"];
            initial_admin: components["schemas"]["Member"];
            credential: components["schemas"]["TemporaryCredential"];
        };
        Member: {
            /** Format: uuid */
            id: string;
            username: components["schemas"]["Username"];
            display_name: string;
            role: components["schemas"]["Role"];
            status: components["schemas"]["UserStatus"];
            mfa_enrolled: boolean;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            activated_at?: string | null;
        };
        MemberPage: {
            items: components["schemas"]["Member"][];
            next_cursor: string | null;
        };
        CreateMemberRequest: {
            username: components["schemas"]["Username"];
            display_name: components["schemas"]["DisplayName"];
            role: components["schemas"]["OrganizationRole"];
            /**
             * @description `enabled`: the member can activate immediately. `suspended`: created suspended; activation possible after reinstatement.
             * @default enabled
             * @enum {string}
             */
            initial_access: "enabled" | "suspended";
        };
        MemberCreated: {
            member: components["schemas"]["Member"];
            credential: components["schemas"]["TemporaryCredential"];
        };
        IpAllowlist: {
            /** @description IPv4/IPv6 addresses or CIDR ranges. Empty = no restriction. */
            entries: string[];
        };
        GrantScope: {
            /** @enum {string} */
            type: "organization" | "project" | "environment" | "connection";
            /**
             * Format: uuid
             * @description Required for non-organization scopes.
             */
            id?: string | null;
        };
        CreateGrantRequest: {
            bundle: components["schemas"]["Bundle"];
            scope: components["schemas"]["GrantScope"];
        };
        Grant: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            user_id: string;
            bundle: components["schemas"]["Bundle"];
            scope: {
                /** @enum {string} */
                type: "organization" | "project" | "environment" | "connection";
                /** Format: uuid */
                id: string;
            };
            permissions: components["schemas"]["Permission"][];
            /** Format: date-time */
            created_at: string;
            /** Format: uuid */
            created_by: string;
        };
        /** @enum {string} */
        SecurityAction: "platform.bootstrap.completed" | "platform.bootstrap.credential_reissued" | "auth.login.password_verified" | "auth.login.failed" | "auth.login.throttled" | "auth.login.succeeded" | "auth.totp.verification_failed" | "auth.totp.replay_rejected" | "auth.recovery_code.used" | "auth.totp.enrollment_started" | "auth.totp.enrolled" | "auth.ip.denied" | "session.created" | "session.expired" | "session.revoked" | "user.created" | "user.activated" | "user.suspended" | "user.reinstated" | "user.revoked" | "user.temporary_password_reissued" | "user.totp_reset" | "organization.created" | "organization.admin.promoted" | "permission.granted" | "permission.revoked" | "ip_allowlist.changed";
        /** @description Metadata only. Never contains credentials, tokens, TOTP secrets, recovery codes, SQL or record values. */
        SecurityEvent: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            organization_id?: string | null;
            /** @description Display label of `organization_id` (slugs are immutable). Resolved for the whole page in one lookup. */
            organization_slug?: string | null;
            /** @description Position in the organization (or platform) stream. */
            seq: number;
            /** Format: date-time */
            occurred_at: string;
            action: components["schemas"]["SecurityAction"];
            /** @enum {string} */
            outcome: "success" | "failure" | "denied";
            /** Format: uuid */
            actor_user_id?: string | null;
            /**
             * @description Display label of `actor_user_id` (usernames are immutable). Null when there is no actor, or when the
             *     actor is not visible to the reader (an organization reader sees its own members and platform staff).
             */
            actor_username?: string | null;
            /** @enum {string|null} */
            target_type?: "user" | "organization" | "session" | "grant" | null;
            /** Format: uuid */
            target_id?: string | null;
            source_ip?: string | null;
            /** Format: uuid */
            request_id?: string | null;
            /** @description Bounded (≤ 2 KiB) map of short string/integer/boolean metadata, e.g. `reason`, `role`, `bundle`. */
            details: {
                [key: string]: string | number | boolean;
            };
        };
        SecurityEventPage: {
            items: components["schemas"]["SecurityEvent"][];
            next_cursor: string | null;
        };
        /** @enum {string} */
        ActivityCategory: "database.schema.viewed" | "database.query.read_executed" | "database.query.write_executed" | "database.data.updated" | "database.data.bulk_updated" | "database.connection.tested" | "database.connection.disconnected";
        /** @description One compact event per completed operation. Never contains query text, parameters, results or records. */
        ActivityEvent: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            organization_id: string;
            /** @description Display label of `organization_id`. */
            organization_slug?: string | null;
            /** Format: uuid */
            project_id?: string | null;
            /** Format: uuid */
            environment_id?: string | null;
            /** Format: uuid */
            connection_id?: string | null;
            /** Format: uuid */
            actor_user_id: string;
            /** @description Display label of `actor_user_id` */
            actor_username?: string | null;
            category: components["schemas"]["ActivityCategory"];
            /** Format: date-time */
            occurred_at: string;
            source_ip?: string | null;
            /** @enum {string} */
            result: "success" | "failure" | "denied" | "cancelled";
            duration_ms: number;
            affected_rows?: number | null;
            /** Format: uuid */
            request_id?: string | null;
        };
        ActivityEventPage: {
            items: components["schemas"]["ActivityEvent"][];
            next_cursor: string | null;
        };
    };
    responses: {
        /** @description Generic authentication failure (`code: invalid_credentials`). Never says which factor failed. */
        InvalidCredentials: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Missing, expired, idle-timed-out or revoked session (`code: unauthenticated`). */
        Unauthenticated: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Authenticated but not permitted (`forbidden`), CSRF failure (`csrf_failed`) or source IP not allowed (`ip_not_allowed`). */
        Forbidden: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Not found, or not visible to the caller (`not_found`). */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /**
         * @description State conflict. Codes: `username_taken`, `organization_slug_taken`, `last_organization_admin`,
         *     `member_not_eligible`, `organization_has_active_admin`, `grant_exists`,
         *     `idempotent_request_already_processed` (with `resource_id`),
         *     `idempotency_key_reused` (same key, different request).
         */
        Conflict: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Invalid input (`validation_failed`, with `errors`) or `scope_not_available`. */
        ValidationFailed: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Too many failed attempts for this username or source address (`too_many_attempts`). */
        TooManyAttempts: {
            headers: {
                "Retry-After"?: number;
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description The `Idempotency-Key` header is missing or malformed (`idempotency_key_required`). */
        IdempotencyKeyRequired: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Updated member. */
        MemberResponse: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Member"];
            };
        };
    };
    parameters: {
        IdempotencyKey: string;
        Limit: number;
        /** @description Opaque `next_cursor` from the previous page. */
        Cursor: string;
        OrganizationId: string;
        UserId: string;
        Action: components["schemas"]["SecurityAction"];
        Outcome: "success" | "failure" | "denied";
        ActivityCategory: components["schemas"]["ActivityCategory"];
        /** @description Inclusive lower bound on `occurred_at` (RFC 3339). */
        From: string;
        /** @description Exclusive upper bound on `occurred_at` (RFC 3339). */
        To: string;
    };
    requestBodies: never;
    headers: {
        /** @description Response must not be cached. */
        NoStore: "no-store";
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getLiveness: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Process is alive. */
            200: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LivenessResponse"];
                };
            };
        };
    };
    getReadiness: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Ready. */
            200: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReadinessResponse"];
                };
            };
            /** @description Not ready. */
            503: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReadinessResponse"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description Password accepted; continue with the indicated step. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FlowStepResponse"];
                };
            };
            401: components["responses"]["InvalidCredentials"];
            422: components["responses"]["ValidationFailed"];
            429: components["responses"]["TooManyAttempts"];
        };
    };
    loginTotp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginTotpRequest"];
            };
        };
        responses: {
            /** @description Authenticated. */
            200: {
                headers: {
                    /** @description `sn_session` (HttpOnly, SameSite=Strict, Path=/) and `sn_csrf` (SameSite=Strict). `Secure` (and the `__Host-` prefix) outside APP_ENV=local. */
                    "Set-Cookie"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginResult"];
                };
            };
            401: components["responses"]["InvalidCredentials"];
            422: components["responses"]["ValidationFailed"];
            429: components["responses"]["TooManyAttempts"];
        };
    };
    startTotpEnrollment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FlowTokenRequest"];
            };
        };
        responses: {
            /** @description Enrollment material. Display once; it is never returned again. */
            200: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TotpEnrollment"];
                };
            };
            401: components["responses"]["InvalidCredentials"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    verifyTotpEnrollment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyTotpRequest"];
            };
        };
        responses: {
            /** @description Code accepted. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NextStepResponse"];
                };
            };
            401: components["responses"]["InvalidCredentials"];
            422: components["responses"]["ValidationFailed"];
            429: components["responses"]["TooManyAttempts"];
        };
    };
    setPermanentPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetPasswordRequest"];
            };
        };
        responses: {
            /** @description Account activated. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NextStepResponse"];
                };
            };
            401: components["responses"]["InvalidCredentials"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    getCurrentSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current session. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CurrentSession"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Session revoked; cookies cleared. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
        };
    };
    listOwnSessions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Active sessions. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["SessionSummary"][];
                    };
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
        };
    };
    revokeOwnSession: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Revoked. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    getPermissionCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Catalogue. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PermissionCatalog"];
                };
            };
            401: components["responses"]["Unauthenticated"];
        };
    };
    listOrganizations: {
        parameters: {
            query?: {
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of organizations. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    createOrganization: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrganizationRequest"];
            };
        };
        responses: {
            /** @description Created. */
            201: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationCreated"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            409: components["responses"]["Conflict"];
            422: components["responses"]["ValidationFailed"];
            428: components["responses"]["IdempotencyKeyRequired"];
        };
    };
    getOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: components["parameters"]["OrganizationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Organization. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationSummary"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    listOrganizationUsersReadOnly: {
        parameters: {
            query?: {
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path: {
                organization_id: components["parameters"]["OrganizationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of members. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MemberPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    reissueInitialAdminTemporaryPassword: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: components["parameters"]["OrganizationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description New temporary password (shown once) and the member it belongs to. */
            200: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InitialAdminCredential"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    listPlatformSecurityEvents: {
        parameters: {
            query?: {
                organization_id?: string;
                action?: components["parameters"]["Action"];
                outcome?: components["parameters"]["Outcome"];
                /** @description Inclusive lower bound on `occurred_at` (RFC 3339). */
                from?: components["parameters"]["From"];
                /** @description Exclusive upper bound on `occurred_at` (RFC 3339). */
                to?: components["parameters"]["To"];
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of events. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SecurityEventPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    listPlatformDatabaseActivity: {
        parameters: {
            query?: {
                organization_id?: string;
                category?: components["parameters"]["ActivityCategory"];
                /** @description Inclusive lower bound on `occurred_at` (RFC 3339). */
                from?: components["parameters"]["From"];
                /** @description Exclusive upper bound on `occurred_at` (RFC 3339). */
                to?: components["parameters"]["To"];
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of events. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityEventPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    getOwnOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The caller's organization. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Organization"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
        };
    };
    listMembers: {
        parameters: {
            query?: {
                status?: components["schemas"]["UserStatus"];
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of members. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MemberPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    createMember: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMemberRequest"];
            };
        };
        responses: {
            /** @description Created. The temporary password is shown only here. */
            201: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MemberCreated"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            409: components["responses"]["Conflict"];
            422: components["responses"]["ValidationFailed"];
            428: components["responses"]["IdempotencyKeyRequired"];
        };
    };
    getMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Member. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Member"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    promoteMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MemberResponse"];
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    suspendMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MemberResponse"];
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    reinstateMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MemberResponse"];
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    revokeMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MemberResponse"];
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    reissueTemporaryPassword: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description New temporary password (shown once). */
            200: {
                headers: {
                    "Cache-Control": components["headers"]["NoStore"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TemporaryCredential"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    resetMemberTotp: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MemberResponse"];
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
        };
    };
    getMemberIpAllowlist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Allowlist (empty = no IP restriction). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IpAllowlist"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    replaceMemberIpAllowlist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IpAllowlist"];
            };
        };
        responses: {
            /** @description Stored allowlist (normalized networks). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IpAllowlist"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    listMemberGrants: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Grants. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Grant"][];
                    };
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    createMemberGrant: {
        parameters: {
            query?: never;
            header: {
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                user_id: components["parameters"]["UserId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateGrantRequest"];
            };
        };
        responses: {
            /** @description Granted. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Grant"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            422: components["responses"]["ValidationFailed"];
            428: components["responses"]["IdempotencyKeyRequired"];
        };
    };
    revokeMemberGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: components["parameters"]["UserId"];
                grant_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Revoked. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    listOrganizationSecurityEvents: {
        parameters: {
            query?: {
                action?: components["parameters"]["Action"];
                outcome?: components["parameters"]["Outcome"];
                /** @description Inclusive lower bound on `occurred_at` (RFC 3339). */
                from?: components["parameters"]["From"];
                /** @description Exclusive upper bound on `occurred_at` (RFC 3339). */
                to?: components["parameters"]["To"];
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of events. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SecurityEventPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            422: components["responses"]["ValidationFailed"];
        };
    };
    listOrganizationDatabaseActivity: {
        parameters: {
            query?: {
                category?: components["parameters"]["ActivityCategory"];
                /** @description Inclusive lower bound on `occurred_at` (RFC 3339). */
                from?: components["parameters"]["From"];
                /** @description Exclusive upper bound on `occurred_at` (RFC 3339). */
                to?: components["parameters"]["To"];
                limit?: components["parameters"]["Limit"];
                /** @description Opaque `next_cursor` from the previous page. */
                cursor?: components["parameters"]["Cursor"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Page of events. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityEventPage"];
                };
            };
            401: components["responses"]["Unauthenticated"];
            403: components["responses"]["Forbidden"];
            422: components["responses"]["ValidationFailed"];
        };
    };
}
