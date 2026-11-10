"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, ChevronLeft, FileText, LogOut, Menu, MessageSquareText, Settings, Users, X } from "lucide-react";
import { Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/misc";
import { signOut, useSession } from "@/lib/auth";
import { useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Visão geral", icon: BarChart3, exact: true },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/briefings", label: "Briefings", icon: FileText },
  { href: "/admin/respostas", label: "Respostas", icon: MessageSquareText },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];
const CRUMB: Record<string, string> = { clientes: "Clientes", briefings: "Briefings", respostas: "Respostas", configuracoes: "Configurações", comparar: "Comparar" };

export function AdminShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => { if (hydrated && !session) router.replace("/admin/login"); }, [hydrated, session, router]);
  React.useEffect(() => setOpen(false), [pathname]);

  if (!hydrated || !session) {
    return <div className="grid min-h-dvh place-items-center"><div className="w-64 space-y-3"><Skeleton className="h-6 w-32" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div></div>;
  }

  const seg = pathname.split("/")[2];
  const crumb = seg ? CRUMB[seg] : "Visão geral";
  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Principal">
      {NAV.map((n) => {
        const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} title={collapsed ? n.label : undefined} aria-current={active ? "page" : undefined}
            className={cn("group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors", active ? "bg-gold-50 text-ink" : "text-muted hover:bg-neutral-100 hover:text-ink", collapsed && "lg:justify-center lg:px-0")}>
            <n.icon className={cn("size-[18px] shrink-0", active ? "text-gold-700" : "")} />
            <span className={cn(collapsed && "lg:hidden")}>{n.label}</span>
            {active && !collapsed && <span className="ml-auto size-1.5 rounded-full bg-gold" aria-hidden />}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh">
      {/* Desktop */}
      <aside className={cn("no-print fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white transition-[width] duration-200 lg:flex", collapsed ? "w-[72px]" : "w-60")}>
        <div className={cn("flex h-16 items-center px-5", collapsed && "justify-center px-0")}>{collapsed ? <span className="font-display text-lg font-extrabold">G<span className="text-gold">.</span></span> : <Wordmark size="sm" />}</div>
        {nav}
        <button onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          className="m-3 flex h-9 items-center justify-center gap-2 rounded-lg text-xs font-medium text-muted hover:bg-neutral-100 hover:text-ink">
          <ChevronLeft className={cn("size-4 transition-transform", collapsed && "rotate-180")} />{!collapsed && "Recolher"}
        </button>
      </aside>
      {/* Mobile drawer */}
      {open && <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside className={cn("no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white transition-transform duration-200 lg:hidden", open ? "translate-x-0" : "-translate-x-full")} aria-hidden={!open}>
        <div className="flex h-16 items-center justify-between px-5"><Wordmark size="sm" /><button onClick={() => setOpen(false)} aria-label="Fechar menu" className="rounded-md p-1 text-muted"><X className="size-5" /></button></div>
        {nav}
      </aside>

      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[72px]" : "lg:pl-60")}>
        <header className="no-print sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur sm:px-8">
          <button onClick={() => setOpen(true)} aria-label="Abrir menu" className="rounded-md p-1.5 text-ink hover:bg-neutral-100 lg:hidden"><Menu className="size-5" /></button>
          <div className="flex items-center gap-2 text-sm"><span className="text-muted">Admin</span><span className="text-neutral-300">/</span><span className="font-semibold">{crumb}</span></div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block"><p className="text-sm font-semibold">{session.name}</p><p className="text-xs text-muted">{session.email}</p></div>
            <div className="grid size-9 place-items-center rounded-full bg-gold-50 text-sm font-bold text-gold-700" aria-hidden>{session.name.charAt(0)}</div>
            <Button variant="ghost" size="sm" onClick={() => { signOut(); router.replace("/admin/login"); }}><LogOut />Sair</Button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
