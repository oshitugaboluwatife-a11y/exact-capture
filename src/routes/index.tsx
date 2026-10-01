import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PublicLayout, Section } from "@/components/site/PublicLayout";
import { roomImage, roomsQuery, settingsQuery } from "@/lib/rooms";
import { HOTEL, naira } from "@/lib/hotel";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BFSSQUARE Hotel & Bar — Earn while you promote luxury hospitality" },
      { name: "description", content: "Stay at BFSSQUARE Hotel & Bar in Sagamu, or join our Remote Sales Executive network and earn 5% on every booking." },
      { property: "og:title", content: "BFSSQUARE Hotel & Bar — Sagamu" },
      { property: "og:description", content: "Premium stays in Sagamu and a remote sales program that pays 5% commission per booking." },
    ],
  }),
  component: Home,
});

function Home() {
  const { data: rooms } = useQuery(roomsQuery);
  const { data: settings } = useQuery(settingsQuery);
  const fee = settings?.onboarding_fee ?? 3000;
  const rate = settings?.commission_rate ?? 5;

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-foreground/80">
              Sagamu, Ogun State
            </span>
            <h1 className="mt-6 text-4xl font-medium leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Earn while you promote luxury hospitality
            </h1>
            <p className="mt-5 max-w-[46ch] text-base text-pretty text-muted-foreground sm:text-lg">
              Join our Remote Sales Executive network, share your promo code, and earn {rate}% on every booking you bring to BFSSQUARE.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button asChild variant="hero" className="h-auto px-6 py-3">
                <Link to="/become-agent">Become a Sales Executive</Link>
              </Button>
              <Button asChild variant="heroOutline" className="h-auto px-6 py-3">
                <Link to="/rooms">Explore the Hotel</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {[
                [`${rate}%`, "Commission per booking"],
                [naira(fee), "One-time agent fee"],
                ["Remote", "Work from anywhere"],
              ].map(([v, l]) => (
                <div key={l}>
                  <p className="font-display text-2xl font-semibold">{v}</p>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="glass rounded-3xl p-3">
              <div className="glass-inset rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Agent dashboard</p>
                  <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground ring-1 ring-primary/30">Live</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[["Bookings", "18"], ["Earned", "₦96,400"], ["Code", "BFS-7Q2K"]].map(([l, v]) => (
                    <div key={l} className="glass-inset rounded-xl p-3">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{l}</p>
                      <p className="mt-1 font-display text-xl font-semibold">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="glass-inset mt-4 rounded-xl p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">This month</span>
                    <span className="font-semibold">₦41,200</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-glass-strong">
                    <div className="h-full w-2/3 rounded-full bg-primary" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Example agent — your numbers update live</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Stay with us</p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">Rooms &amp; suites</h2>
          </div>
          <Link to="/rooms" className="text-sm font-medium text-muted-foreground hover:text-foreground">View all rooms</Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {(rooms ?? []).map((r) => (
            <Link key={r.id} to="/book" search={{ room: r.slug }} className="glass block rounded-2xl p-3 transition hover:bg-glass-strong">
              <img src={roomImage(r.slug)} alt={r.name} loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full rounded-xl object-cover" />
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">{r.name}</h3>
                  <p className="whitespace-nowrap font-display text-lg font-semibold text-primary">
                    {naira(r.price)}<span className="text-xs text-muted-foreground"> /night</span>
                  </p>
                </div>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{r.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* How it works */}
      <Section>
        <div className="glass rounded-3xl p-8 lg:p-12">
          <p className="eyebrow">Become a Sales Executive</p>
          <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">How it works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Register", "Create your agent profile in a couple of minutes."],
              [`Pay ${naira(fee)}`, "A one-time activation fee, paid securely via Paystack."],
              ["Get your promo code", "Share your unique code and link on socials and WhatsApp."],
              [`Earn ${rate}%`, "Collect commission on every confirmed booking you drive."],
            ].map(([t, d], i) => (
              <div key={t}>
                <span className="grid size-10 place-items-center rounded-full bg-accent font-display text-lg font-semibold text-primary ring-1 ring-primary/30">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Contact */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Get in touch</p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">Visit us in Sagamu</h2>
            <div className="mt-8 space-y-3 text-sm text-muted-foreground">
              <p>{HOTEL.address}</p>
              <p>{HOTEL.email}</p>
              <p>{HOTEL.phone}</p>
            </div>
            <Button asChild variant="heroOutline" className="mt-8 h-auto px-6 py-3">
              <Link to="/contact">Contact &amp; directions</Link>
            </Button>
          </div>
          <div className="glass overflow-hidden rounded-2xl p-2">
            <iframe
              title="Map"
              className="h-72 w-full rounded-xl"
              loading="lazy"
              src={`https://www.google.com/maps?q=${encodeURIComponent(HOTEL.mapQuery)}&output=embed`}
            />
          </div>
        </div>
      </Section>
    </PublicLayout>
  );
}
