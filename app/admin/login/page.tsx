"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/fields";
import { Wordmark } from "@/components/ui/misc";
import { signIn, useSession } from "@/lib/auth";
import { useHydrated } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const session = useSession();
  const hydrated = useHydrated();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => { if (hydrated && session) router.replace("/admin"); }, [hydrated, session, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const r = await signIn(email, password);
    setLoading(false);
    if (!r.ok) setError(r.error); else router.replace("/admin");
  }

  return (
    <div className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-3 duration-500">
        <div className="mb-10 text-center"><Wordmark size="lg" /></div>
        <div className="rounded-xl border border-line bg-white p-7 shadow-lift">
          <h1 className="text-xl font-bold">Acesso administrativo</h1>
          <p className="mt-1 text-sm text-muted">Entre para gerenciar clientes e briefings.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!error} /></div>
            <div><Label htmlFor="password">Senha</Label><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!error} /></div>
            <FieldError>{error}</FieldError>
            <Button type="submit" size="lg" className="w-full" loading={loading}>{loading ? "Entrando…" : "Entrar"}</Button>
          </form>
        </div>
        <p className="mt-5 flex items-start gap-2 rounded-lg bg-gold-50 px-3.5 py-3 text-xs leading-relaxed text-gold-800">
          <Info className="mt-0.5 size-3.5 shrink-0" />Modo demonstração, sem backend: qualquer e-mail válido com senha de 6+ caracteres entra. A autenticação real será conectada depois.
        </p>
      </div>
    </div>
  );
}
