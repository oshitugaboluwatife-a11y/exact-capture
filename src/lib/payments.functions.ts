import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function randomCode(len: number) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  for (const b of bytes) s += chars[b % chars.length];
  return s;
}

/** Starts a Paystack checkout for the signed-in agent's onboarding fee. */
export const startOnboardingPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ origin: z.string().url() }).parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env["PAYSTACK_SECRET_KEY"];
    if (!key) throw new Error("Payments are not configured yet.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: agent } = await supabaseAdmin.from("agents").select("*").eq("user_id", context.userId).maybeSingle();
    if (!agent) throw new Error("Agent profile not found.");
    if (agent.status === "active") return { alreadyActive: true as const, url: null };

    const { data: settings } = await supabaseAdmin.from("settings").select("onboarding_fee").eq("id", 1).single();
    const fee = Number(settings?.onboarding_fee ?? 3000);
    const reference = `BFS-ONB-${Date.now()}-${randomCode(4)}`;

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: agent.email,
        amount: Math.round(fee * 100),
        currency: "NGN",
        reference,
        callback_url: `${data.origin}/payment-callback`,
        metadata: { user_id: context.userId, purpose: "agent_onboarding" },
      }),
    });
    const json = (await res.json()) as { status: boolean; message: string; data?: { authorization_url: string } };
    if (!json.status || !json.data) {
      console.error("Paystack init failed", json.message);
      throw new Error("Could not start payment. Please try again.");
    }
    await supabaseAdmin.from("onboarding_payments").insert({ user_id: context.userId, reference, amount: fee });
    return { alreadyActive: false as const, url: json.data.authorization_url };
  });

/** Verifies a Paystack transaction server-side and activates the agent. */
export const verifyOnboardingPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ reference: z.string().min(5).max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env["PAYSTACK_SECRET_KEY"];
    if (!key) throw new Error("Payments are not configured yet.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: payment } = await supabaseAdmin
      .from("onboarding_payments")
      .select("*")
      .eq("reference", data.reference)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!payment) return { ok: false, message: "Payment not found." };
    if (payment.verified) return { ok: true, message: "Already verified." };

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const json = (await res.json()) as { status: boolean; data?: { status: string; amount: number; currency: string; paid_at: string } };
    const tx = json.data;
    const success = json.status && tx?.status === "success" && tx.currency === "NGN" && tx.amount >= Number(payment.amount) * 100;

    if (!success) {
      const status = tx?.status === "abandoned" ? "cancelled" : tx?.status === "failed" ? "failed" : "pending";
      await supabaseAdmin.from("onboarding_payments").update({ status }).eq("id", payment.id);
      return { ok: false, message: "Payment was not successful." };
    }

    await supabaseAdmin
      .from("onboarding_payments")
      .update({ status: "successful", verified: true, paid_at: tx!.paid_at ?? new Date().toISOString() })
      .eq("id", payment.id);

    // Generate a unique promo code
    let promo = "";
    for (let i = 0; i < 8; i++) {
      const candidate = `BFS-${randomCode(5)}`;
      const { data: clash } = await supabaseAdmin.from("agents").select("user_id").eq("promo_code", candidate).maybeSingle();
      if (!clash) { promo = candidate; break; }
    }
    await supabaseAdmin
      .from("agents")
      .update({ status: "active", promo_code: promo, activated_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .is("promo_code", null);
    return { ok: true, message: "Account activated." };
  });
