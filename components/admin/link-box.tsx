"use client";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/misc";

export function briefingUrl(token: string) { return `${window.location.origin}/briefing/${token}`; }

export function LinkBox({ token }: { token: string }) {
  const url = briefingUrl(token);
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-neutral-50 px-3 py-2.5 text-[13px] text-neutral-700">{url}</code>
      <div className="flex gap-2">
        <CopyButton text={url} label="Copiar link" okMsg="Link copiado!" variant="primary" size="md" />
        <Button asChild variant="secondary"><a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink />Abrir</a></Button>
      </div>
    </div>
  );
}
