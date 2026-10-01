import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PublicLayout, Section } from "@/components/site/PublicLayout";
import { roomImage, roomsQuery } from "@/lib/rooms";
import { naira } from "@/lib/hotel";

export const Route = createFileRoute("/rooms")({
  head: () => ({
    meta: [
      { title: "Rooms & Suites — BFSSQUARE Hotel & Bar" },
      { name: "description", content: "Deluxe doubles, executive kings and suites in Sagamu, with nightly prices in naira." },
      { property: "og:title", content: "Rooms & Suites — BFSSQUARE Hotel & Bar" },
      { property: "og:description", content: "Browse rooms and book your stay in Sagamu." },
    ],
  }),
  component: RoomsPage,
});

function RoomsPage() {
  const { data: rooms, isLoading } = useQuery(roomsQuery);
  return (
    <PublicLayout>
      <Section className="pt-6">
        <p className="eyebrow">Stay with us</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">Rooms &amp; suites</h1>
        {isLoading && <p className="mt-10 text-muted-foreground">Loading rooms…</p>}
        <div className="mt-10 space-y-6">
          {(rooms ?? []).map((r) => (
            <div key={r.id} className="glass grid gap-6 rounded-3xl p-3 md:grid-cols-2">
              <img src={roomImage(r.slug)} alt={r.name} loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full rounded-2xl object-cover" />
              <div className="flex flex-col p-4 md:p-6">
                <h2 className="text-2xl font-semibold">{r.name}</h2>
                <p className="mt-1 font-display text-xl text-primary">{naira(r.price)} <span className="text-sm text-muted-foreground">/ night · up to {r.capacity} guests</span></p>
                <p className="mt-4 text-muted-foreground">{r.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {r.amenities.map((a) => (
                    <span key={a} className="glass-inset rounded-full px-3 py-1 text-xs">{a}</span>
                  ))}
                </div>
                <Button asChild variant="hero" className="mt-auto h-auto w-fit px-6 py-3 md:mt-8">
                  <Link to="/book" search={{ room: r.slug }}>Book this room</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}
