import { redirect } from "next/navigation";

import { ServiceUnavailable } from "@/components/app/states";
import { loadSession, ROLE_HOME } from "@/lib/session";

export const instant = false;

export default async function Home() {
  const state = await loadSession();
  switch (state.kind) {
    case "ok":
      redirect(ROLE_HOME[state.session.user.role]);
    case "signed-out":
      redirect("/login");
    case "ended":
      redirect("/session-ended");
    case "ip-denied":
      redirect("/access-denied?reason=ip");
    case "unavailable":
      return <ServiceUnavailable />;
  }
}
