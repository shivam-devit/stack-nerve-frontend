import { Clock, MonitorSmartphone, PauseCircle, Smartphone } from "lucide-react";

import { Card, CardBody, CardHeader } from "./card";

/** Facts stated by the API contract (sessionCookie scheme, login and session endpoints). */
const POLICY = [
  { Icon: Clock, label: "Session lifetime", value: "120 min", hint: "From sign-in, never extended" },
  { Icon: PauseCircle, label: "Idle timeout", value: "30 min", hint: "Without activity" },
  { Icon: MonitorSmartphone, label: "Concurrent sessions", value: "3 per user", hint: "A 4th sign-in ends the oldest" },
  { Icon: Smartphone, label: "Two-step verification", value: "Required", hint: "Google Authenticator compatible" },
];

export function PolicyCard({ title, description }: { title: string; description: string }) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <CardBody>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {POLICY.map(({ Icon, label, value, hint }) => (
            <li key={label} className="rounded-md border border-line-subtle bg-panel p-3">
              <p className="flex items-center gap-1.5 text-xs text-ink-3">
                <Icon className="size-3.5" aria-hidden />
                {label}
              </p>
              <p className="mt-0.5 text-base font-[650]">{value}</p>
              <p className="text-xs text-ink-3">{hint}</p>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}
