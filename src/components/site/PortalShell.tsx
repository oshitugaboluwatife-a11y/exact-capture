import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "./AmbientGlow";
import { Logo } from "./SiteHeader";

export function PortalShell({ children, isAdmin }: { children: ReactNode; isAdmin?: boolean }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="relative min-h-screen overflow-hidden">
      <AmbientGlow />
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <Link to="/dashboard" className="text-foreground/75 hover:text-foreground" activeProps={{ className: "text-foreground" }}>My dashboard</Link>
          {isAdmin && <Link to="/admin" className="text-foreground/75 hover:text-foreground" activeProps={{ className: "text-foreground" }}>Admin</Link>}
          <Button variant="heroOutline" size="sm" className="px-4" onClick={signOut}>Sign out</Button>
        </div>
      </header>
      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-16 lg:px-10">{children}</main>
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    ["confirmed", "completed", "paid", "active", "successful", "approved"].includes(status)
      ? "bg-success/15 text-success"
      : ["cancelled", "failed", "suspended", "rejected"].includes(status)
        ? "bg-destructive/15 text-destructive"
        : "bg-accent text-accent-foreground";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${tone}`}>{status.replace("_", " ")}</span>;
}
