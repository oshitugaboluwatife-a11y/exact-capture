import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PortalShell, Stat, StatusPill } from "@/components/site/PortalShell";
import { useIsAdmin } from "@/hooks/use-auth";
import { settingsQuery } from "@/lib/rooms";
import { naira } from "@/lib/hotel";
import { startOnboardingPayment } from "@/lib/payments.functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Agent Dashboard — BFSSQUARE" }, { name: "description", content: "Your bookings, commissions and promo code." }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const isAdmin = useIsAdmin(user.id);
  const qc = useQueryClient();

  const agentQ = useQuery({
    queryKey: ["my-agent", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("agents").select("*").eq("user_id", user.id).maybeSingle();
      if (data) return data;
      const m = user.user_metadata ?? {};
      const { data: created, error } = await supabase
        .from("agents")
        .insert({ user_id: user.id, email: user.email!, full_name: m.full_name || user.email!.split("@")[0], phone: m.phone ?? "", city: m.city ?? "" })
        .select("*")
        .single();
      if (error) throw error;
      return created;
    },
  });
  const bookingsQ = useQuery({
    queryKey: ["my-bookings", user.id],
    enabled: agentQ.data?.status === "active",
    queryFn: async () => {
      const { data, error } = await supabase.from("bookings").select("*, rooms(name)").eq("agent_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const agent = agentQ.data;
  if (agentQ.isLoading || !agent) {
    return <PortalShell isAdmin={isAdmin}><p className="text-muted-foreground">Loading your account…</p></PortalShell>;
  }

  if (agent.status !== "active") {
    return (
      <PortalShell isAdmin={isAdmin}>
        <PayPanel name={agent.full_name} onDone={() => qc.invalidateQueries({ queryKey: ["my-agent"] })} />
        {isAdmin && (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            You're the hotel admin. <Link to="/admin" className="text-primary underline">Open the admin dashboard</Link>.
          </p>
        )}
      </PortalShell>
    );
  }

  const bookings = bookingsQ.data ?? [];
  const valid = bookings.filter((b) => b.status !== "cancelled");
  const sales = valid.reduce((s, b) => s + Number(b.total), 0);
  const earned = valid.filter((b) => ["confirmed", "completed"].includes(b.status)).reduce((s, b) => s + Number(b.commission_amount), 0);
  const pending = valid.filter((b) => b.status === "pending").reduce((s, b) => s + Number(b.commission_amount), 0);
  const paid = bookings.filter((b) => b.commission_status === "paid").reduce((s, b) => s + Number(b.commission_amount), 0);
  const link = `${typeof window !== "undefined" ? window.location.origin : ""}/book?ref=${agent.promo_code}`;
  const copy = (t: string) => { navigator.clipboard.writeText(t); toast.success("Copied"); };

  return (
    <PortalShell isAdmin={isAdmin}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Agent dashboard · {agent.agent_code}</p>
          <h1 className="mt-2 text-3xl font-medium sm:text-4xl">Welcome, {agent.full_name.split(" ")[0]}</h1>
        </div>
        <StatusPill status={agent.status} />
      </div>

      <div className="glass mt-8 grid gap-4 rounded-3xl p-5 md:grid-cols-2">
        <div className="glass-inset rounded-2xl p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Your promo code</p>
          <div className="mt-1 flex items-center justify-between">
            <p className="font-display text-3xl text-primary">{agent.promo_code}</p>
            <Button variant="ghost" size="icon" onClick={() => copy(agent.promo_code!)}><Copy /></Button>
          </div>
        </div>
        <div className="glass-inset rounded-2xl p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Your booking link</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="truncate text-sm">{link}</p>
            <Button variant="ghost" size="icon" onClick={() => copy(link)}><Copy /></Button>
          </div>
          <a className="mt-2 inline-block text-xs text-primary underline" target="_blank" rel="noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`Book your stay at BFSSQUARE Hotel & Bar, Sagamu: ${link}`)}`}>Share on WhatsApp</a>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Bookings" value={valid.length} />
        <Stat label="Sales volume" value={naira(sales)} />
        <Stat label="Earned" value={naira(earned)} hint="Confirmed bookings" />
        <Stat label="Pending" value={naira(pending)} hint="Awaiting confirmation" />
        <Stat label="Paid out" value={naira(paid)} />
      </div>

      <div className="glass mt-8 overflow-x-auto rounded-3xl p-5">
        <h2 className="mb-4 text-xl font-medium">Your bookings</h2>
        {bookings.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No bookings yet. Share your link to get your first one!</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="py-2">Ref</th><th>Guest</th><th>Room</th><th>Dates</th><th>Total</th><th>Commission</th><th>Status</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t border-border">
                  <td className="py-3 font-mono text-xs">{b.booking_ref}</td>
                  <td>{b.guest_name.split(" ")[0]}</td>
                  <td>{(b.rooms as { name: string } | null)?.name}</td>
                  <td className="whitespace-nowrap">{b.check_in} → {b.check_out}</td>
                  <td>{naira(b.total)}</td>
                  <td>{naira(b.commission_amount)} <span className="text-xs text-muted-foreground">({b.commission_status})</span></td>
                  <td><StatusPill status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </PortalShell>
  );
}

function PayPanel({ name }: { name: string; onDone: () => void }) {
  const { data: s } = useQuery(settingsQuery);
  const start = useServerFn(startOnboardingPayment);
  const [busy, setBusy] = useState(false);
  async function pay() {
    setBusy(true);
    try {
      const r = await start({ data: { origin: window.location.origin } });
      if (r.url) window.location.href = r.url;
      else window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not start payment");
      setBusy(false);
    }
  }
  return (
    <div className="glass mx-auto mt-8 max-w-xl rounded-3xl p-8 text-center">
      <p className="eyebrow">One step left</p>
      <h1 className="mt-3 text-3xl font-medium">Activate your agent account</h1>
      <p className="mt-4 text-muted-foreground">Hi {name.split(" ")[0]}, pay the one-time onboarding fee to receive your promo code and start earning {s?.commission_rate ?? 5}% commission.</p>
      <p className="mt-6 font-display text-4xl text-primary">{naira(s?.onboarding_fee ?? 3000)}</p>
      <Button variant="hero" className="mt-6 h-auto px-8 py-3" disabled={busy} onClick={pay}>{busy ? "Redirecting…" : "Pay with Paystack"}</Button>
      <p className="mt-4 text-xs text-muted-foreground">Your account activates automatically once Paystack confirms the payment.</p>
    </div>
  );
}
