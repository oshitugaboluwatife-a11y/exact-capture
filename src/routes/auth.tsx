import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AmbientGlow } from "@/components/site/AmbientGlow";
import { Logo } from "@/components/site/SiteHeader";

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => z.object({ mode: z.enum(["signin", "signup"]).optional() }).parse(s),
  head: () => ({
    meta: [
      { title: "Sign in — BFSSQUARE Sales Portal" },
      { name: "description", content: "Sign in or register as a BFSSQUARE Remote Sales Executive." },
      { property: "og:title", content: "BFSSQUARE Sales Portal" },
      { property: "og:description", content: "Agent and admin sign in." },
    ],
  }),
  component: AuthPage,
});

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  city: z.string().trim().max(60),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState(search.mode ?? "signin");
  const [f, setF] = useState({ fullName: "", phone: "", city: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const p = signupSchema.safeParse(f);
        if (!p.success) throw new Error(p.error.issues[0].message);
        const { error } = await supabase.auth.signUp({
          email: p.data.email,
          password: p.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { full_name: p.data.fullName, phone: p.data.phone, city: p.data.city },
          },
        });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: f.email, password: f.password });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-6 py-12">
      <AmbientGlow />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="glass rounded-3xl p-8">
          {sent ? (
            <div className="text-center">
              <h1 className="text-2xl font-medium">Check your email</h1>
              <p className="mt-3 text-sm text-muted-foreground">We sent a confirmation link to {f.email}. Click it, then sign in to pay your activation fee.</p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-medium">{mode === "signup" ? "Register as a Sales Executive" : "Welcome back"}</h1>
              <form onSubmit={submit} className="mt-6 space-y-4">
                {mode === "signup" && (
                  <>
                    <F label="Full name"><Input required value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} /></F>
                    <div className="grid grid-cols-2 gap-3">
                      <F label="Phone"><Input required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></F>
                      <F label="City"><Input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></F>
                    </div>
                  </>
                )}
                <F label="Email"><Input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></F>
                <F label="Password"><Input type="password" required minLength={mode === "signup" ? 8 : 1} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></F>
                <Button type="submit" variant="hero" disabled={busy} className="h-auto w-full py-3">
                  {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
                </Button>
              </form>
              <button className="mt-5 w-full text-center text-sm text-muted-foreground hover:text-foreground" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
                {mode === "signup" ? "Already registered? Sign in" : "New here? Register as an agent"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-muted-foreground">{label}</Label>{children}</div>;
}
