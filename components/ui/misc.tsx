"use client";
import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "./button";
import { cn } from "@/lib/utils";

export function Wordmark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const s = { sm: "text-base", md: "text-xl", lg: "text-3xl" }[size];
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-display font-extrabold tracking-[0.14em] text-ink", s, className)}>
      GBRAND<span className="mb-0.5 inline-block size-[0.32em] rounded-[2px] bg-gold" aria-hidden />
    </span>
  );
}

export async function copyText(text: string, okMsg = "Copiado!") {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(okMsg);
    return true;
  } catch {
    toast.error("Não foi possível copiar. Selecione o texto e copie manualmente.");
    return false;
  }
}

export function CopyButton({ text, label = "Copiar", okMsg, variant = "secondary", size = "sm", iconOnly, className }: {
  text: string | (() => string); label?: string; okMsg?: string; iconOnly?: boolean; className?: string; variant?: ButtonProps["variant"]; size?: ButtonProps["size"];
}) {
  const [done, setDone] = React.useState(false);
  return (
    <Button type="button" variant={variant} size={iconOnly ? "icon" : size} className={className} aria-label={iconOnly ? label : undefined} title={iconOnly ? label : undefined}
      onClick={async () => { if (await copyText(typeof text === "function" ? text() : text, okMsg)) { setDone(true); setTimeout(() => setDone(false), 1800); } }}>
      {done ? <Check className="text-success" /> : <Copy />}{!iconOnly && (done ? "Copiado" : label)}
    </Button>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: React.ComponentType<{ className?: string }>; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-gold-50 text-gold-700"><Icon className="size-5" /></div>
      <h3 className="text-[15px] font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-bold">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
