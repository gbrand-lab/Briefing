"use client";
import * as React from "react";
import { Skeleton } from "@/components/ui/card";
import { resolveToken } from "@/lib/selectors";
import { useDB, useHydrated } from "@/lib/store";
import { TOKEN_RE } from "@/lib/utils";
import { DoneScreen, PortalShell, UnavailableScreen } from "./screens";
import { Wizard } from "./wizard";

export function BriefingPortal({ token }: { token: string }) {
  const db = useDB();
  const hydrated = useHydrated();
  const [justSubmitted, setJustSubmitted] = React.useState(false);

  if (!hydrated) {
    return (
      <PortalShell>
        <div className="space-y-4 py-16"><Skeleton className="h-3 w-24" /><Skeleton className="h-12 w-4/5" /><Skeleton className="h-24 w-full" /><Skeleton className="h-12 w-48" /></div>
      </PortalShell>
    );
  }
  const found = TOKEN_RE.test(token) ? resolveToken(db, token) : null;
  if (!found && !justSubmitted) return <PortalShell><UnavailableScreen /></PortalShell>;
  const company = found?.client.companyName ?? "";
  if (justSubmitted) return <PortalShell company={company}><DoneScreen company={company} /></PortalShell>;
  if (found!.briefing.submittedAt) return <PortalShell company={company}><DoneScreen company={company} already /></PortalShell>;

  return (
    <PortalShell company={company}>
      <Wizard token={token} company={company} initial={found!.response} onSubmitted={() => setJustSubmitted(true)} />
    </PortalShell>
  );
}
