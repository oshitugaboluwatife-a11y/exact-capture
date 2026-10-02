import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PublicLayout, Section } from "@/components/site/PublicLayout";
import { roomsQuery } from "@/lib/rooms";
import { naira } from "@/lib/hotel";
import { checkPromo, createBooking } from "@/lib/bookings.functions";

export const Route = createFileRoute("/book")({
  validateSearch: (s) =>
    z.object({ room: z.string().optional(), ref: z.string().optional() }).parse(s),
  head: () => ({
    meta: [
      { title: "Book a Stay — BFSSQUARE Hotel & Bar" },
      { name: "description", content: "Reserve your room at BFSSQUARE Hotel & Bar, Sagamu. Have a promo code? Add it at checkout." },
      { property: "og:title", content: "Book a Stay — BFSSQUARE Hotel & Bar" },
      { property: "og:description", content: "Reserve a room in Sagamu in under a minute." },
    ],
  }),
  component: BookPage,
});

function BookPage() {
  const search = Route.useSearch();
  const { data: rooms } = useQuery(roomsQuery);
  const check = useServerFn(checkPromo);
  const book = useServerFn(createBooking);
  const [roomSlug, setRoomSlug] = useState(search.room ?? "");
  const [promo, setPromo] = useState("");
  const [promoState, setPromoState] = useState<null | { valid: boolean; name: string | null }>(null);
  const [f, setF] = useState({ name: "", email: "", phone: "", guests: 1, checkIn: "", checkOut: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | { ref: string; total: number; nights: number; roomName: string }>(null);

  useEffect(() => {
    const ref = search.ref ?? (typeof window !== "undefined" ? localStorage.getItem("bfs_ref") ?? "" : "");
    if (search.ref) localStorage.setItem("bfs_ref", search.ref.toUpperCase());
    if (ref) { setPromo(ref.toUpperCase()); void validate(ref); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (!roomSlug && rooms?.[0]) setRoomSlug(rooms[0].slug); }, [rooms, roomSlug]);

  async function validate(code: string) {
    if (code.trim().length < 3) return setPromoState(null);
    const r = await check({ data: { code } });
    setPromoState({ valid: r.valid, name: r.agentFirstName });
  }

  const room = rooms?.find((r) => r.slug === roomSlug);
  const nights = f.checkIn && f.checkOut ? Math.round((+new Date(f.checkOut) - +new Date(f.checkIn)) / 86400000) : 0;
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!room) return;
    setBusy(true);
    try {
      const r = await book({
        data: {
          roomId: room.id, guestName: f.name, guestEmail: f.email, guestPhone: f.phone, guests: Number(f.guests),
          checkIn: f.checkIn, checkOut: f.checkOut, promoCode: promoState?.valid ? promo : undefined, notes: f.notes,
        },
      });
      setDone(r);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally { setBusy(false); }
  }

  if (done) {
    return (
      <PublicLayout>
        <Section className="max-w-2xl pt-6">
          <div className="glass rounded-3xl p-8 text-center">
            <p className="eyebrow">Booking received</p>
            <h1 className="mt-3 text-3xl font-medium">Thank you, {f.name.split(" ")[0]}!</h1>
            <p className="mt-4 text-muted-foreground">Your reference is</p>
            <p className="mt-1 font-display text-3xl text-primary">{done.ref}</p>
            <p className="mt-6 text-sm text-muted-foreground">
              {done.roomName} · {done.nights} night{done.nights > 1 ? "s" : ""} · {naira(done.total)}. Our front desk will contact you to confirm and arrange payment.
            </p>
          </div>
        </Section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <Section className="pt-6">
        <p className="eyebrow">Reservations</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">Book your stay</h1>
        <form onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-3">
          <div className="glass space-y-5 rounded-3xl p-6 lg:col-span-2">
            <div>
              <Label>Room</Label>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {(rooms ?? []).map((r) => (
                  <button type="button" key={r.id} onClick={() => setRoomSlug(r.slug)}
                    className={`rounded-xl p-3 text-left text-sm transition ${roomSlug === r.slug ? "bg-accent ring-1 ring-primary" : "glass-inset"}`}>
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-primary">{naira(r.price)}/night</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Check-in"><Input type="date" required min={today} value={f.checkIn} onChange={(e) => setF({ ...f, checkIn: e.target.value })} /></Field>
              <Field label="Check-out"><Input type="date" required min={f.checkIn || today} value={f.checkOut} onChange={(e) => setF({ ...f, checkOut: e.target.value })} /></Field>
              <Field label="Full name"><Input required maxLength={100} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Email"><Input type="email" required maxLength={255} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
              <Field label="Phone"><Input required maxLength={20} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
              <Field label="Guests"><Input type="number" min={1} max={room?.capacity ?? 4} value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })} /></Field>
            </div>
            <Field label="Special requests (optional)"><Textarea maxLength={500} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
          </div>

          <div className="glass h-fit space-y-5 rounded-3xl p-6">
            <Field label="Promo code (optional)">
              <Input value={promo} placeholder="BFS-XXXXX" onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoState(null); }} onBlur={() => validate(promo)} />
              {promoState && (
                <p className={`mt-2 text-xs ${promoState.valid ? "text-success" : "text-destructive"}`}>
                  {promoState.valid ? `Code applied — referred by ${promoState.name}` : "This code isn't valid."}
                </p>
              )}
            </Field>
            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Room</span><span>{room?.name ?? "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Nights</span><span>{nights > 0 ? nights : "—"}</span></div>
              <div className="flex justify-between font-display text-xl"><span>Total</span><span className="text-primary">{nights > 0 && room ? naira(nights * Number(room.price)) : "—"}</span></div>
            </div>
            <Button type="submit" variant="hero" disabled={busy || nights < 1} className="h-auto w-full py-3">
              {busy ? "Sending…" : "Request booking"}
            </Button>
            <p className="text-xs text-muted-foreground">Pay at the hotel. We'll call to confirm.</p>
          </div>
        </form>
      </Section>
    </PublicLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-muted-foreground">{label}</Label>{children}</div>;
}
