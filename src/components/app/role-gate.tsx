import type { ReactNode } from "react";

import type { Role } from "@/lib/api/types";
import { loadSession } from "@/lib/session";

import { PageFrame } from "./page-frame";
import { ForbiddenState } from "./states";

/** UX gate only: the backend enforces every permission independently. */
export async function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const state = await loadSession();
  if (state.kind !== "ok") return null;
  if (state.session.user.role !== role) {
    return (
      <PageFrame crumbs={[{ label: "Access denied" }]}>
        <ForbiddenState allowed={role} current={state.session.user.role} />
      </PageFrame>
    );
  }
  return children;
}
