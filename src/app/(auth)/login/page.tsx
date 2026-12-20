import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthFlow } from "@/features/auth/auth-flow";
import { loadSession, ROLE_HOME } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const [state, params] = await Promise.all([loadSession(), searchParams]);
  if (state.kind === "ok") redirect(ROLE_HOME[state.session.user.role]);
  const notice =
    params.signed_out === "1"
      ? ({ tone: "ok", text: "You've signed out." } as const)
      : state.kind === "unavailable"
        ? ({ tone: "warn", text: "StackNerve can't reach its API right now. You may not be able to sign in until it's back." } as const)
        : undefined;
  return <AuthFlow initialNotice={notice} />;
}
