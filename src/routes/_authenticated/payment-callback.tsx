import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { PortalShell } from "@/components/site/PortalShell";
import { verifyOnboardingPayment } from "@/lib/payments.functions";

export const Route = createFileRoute("/_authenticated/payment-callback")({
  validateSearch: (s) => z.object({ reference: z.string().optional(), trxref: z.string().optional() }).parse(s),
  head: () => ({ meta: [{ title: "Verifying payment — BFSSQUARE" }] }),
  component: Callback,
});

function Callback() {
  const { reference, trxref } = Route.useSearch();
  const verify = useServerFn(verifyOnboardingPayment);
  const [state, setState] = useState<{ ok: boolean | null; message: string }>({ ok: null, message: "Verifying your payment…" });
  useEffect(() => {
    const ref = reference ?? trxref;
    if (!ref) return setState({ ok: false, message: "No payment reference found." });
    verify({ data: { reference: ref } })
      .then((r) => setState({ ok: r.ok, message: r.message }))
      .catch(() => setState({ ok: false, message: "Could not verify payment. Please try again." }));
  }, [reference, trxref, verify]);
  return (
    <PortalShell>
      <div className="glass mx-auto mt-12 max-w-lg rounded-3xl p-8 text-center">
        <h1 className="text-2xl font-medium">
          {state.ok === null ? "Please wait" : state.ok ? "You're activated! 🎉" : "Payment not confirmed"}
        </h1>
        <p className="mt-3 text-muted-foreground">{state.message}</p>
        {state.ok !== null && (
          <Button asChild variant="hero" className="mt-6 h-auto px-6 py-3"><Link to="/dashboard">Go to dashboard</Link></Button>
        )}
      </div>
    </PortalShell>
  );
}
