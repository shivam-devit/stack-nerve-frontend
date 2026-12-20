import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthFlow, type Message } from "@/features/auth/auth-flow";
import { ROLE_HOME } from "@/lib/roles";
import { loadSession } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const [state, params] = await Promise.all([loadSession(), searchParams]);
  // Already signed in: go straight to the role's home page.
  if (state.kind === "ok") redirect(ROLE_HOME[state.session.user.role]);
  const message: Message | undefined =
    params.signed_out === "1"
      ? { tone: "ok", title: "You've signed out", body: "This session has ended on the server." }
      : state.kind === "unavailable"
        ? { tone: "warn", title: "StackNerve can't reach its API right now", body: "You may not be able to sign in until it's back." }
        : undefined;
  return <AuthFlow initialMessage={message} />;
}
