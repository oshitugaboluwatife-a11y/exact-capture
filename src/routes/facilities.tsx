import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout, Section } from "@/components/site/PublicLayout";

export const Route = createFileRoute("/facilities")({
  head: () => ({
    meta: [
      { title: "Facilities, Restaurant & Bar — BFSSQUARE" },
      { name: "description", content: "Restaurant, bar, events and amenities at BFSSQUARE Hotel & Bar, Sagamu." },
      { property: "og:title", content: "Facilities, Restaurant & Bar — BFSSQUARE" },
      { property: "og:description", content: "Dine, unwind and host events at BFSSQUARE in Sagamu." },
    ],
  }),
  component: Facilities,
});

const items = [
  ["Restaurant", "Nigerian and continental dishes served all day, from breakfast to late dinner."],
  ["The Bar", "Cocktails, chilled drinks and evening vibes in a relaxed, premium setting."],
  ["Events", "Host birthdays, meetings and small celebrations with our events team."],
  ["24/7 Power & Wi-Fi", "Uninterrupted power supply and fast internet in every room."],
  ["Secure Parking", "Gated, monitored parking for guests throughout your stay."],
  ["Room Service", "Meals and drinks delivered straight to your room."],
];

function Facilities() {
  return (
    <PublicLayout>
      <Section className="pt-6">
        <p className="eyebrow">Facilities</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">Restaurant, bar &amp; more</h1>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([t, d]) => (
            <div key={t} className="glass rounded-2xl p-6">
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}
