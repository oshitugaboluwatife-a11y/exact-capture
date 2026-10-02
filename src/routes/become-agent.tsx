import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PublicLayout, Section } from "@/components/site/PublicLayout";
import { settingsQuery } from "@/lib/rooms";
import { naira } from "@/lib/hotel";

export const Route = createFileRoute("/become-agent")({
  head: () => ({
    meta: [
      { title: "Become a Remote Sales Executive — BFSSQUARE" },
      { name: "description", content: "Promote BFSSQUARE Hotel & Bar from anywhere and earn commission on every booking made with your promo code." },
      { property: "og:title", content: "Become a Remote Sales Executive — BFSSQUARE" },
      { property: "og:description", content: "Earn commission promoting a premium Sagamu hotel." },
    ],
  }),
  component: BecomeAgent,
});

function BecomeAgent() {
  const { data: s } = useQuery(settingsQuery);
  const fee = naira(s?.onboarding_fee ?? 3000);
  const rate = `${s?.commission_rate ?? 5}%`;
  const perks = [
    [`${rate} commission`, "Earned on every confirmed booking made with your code."],
    ["Your own promo code", "Plus a personal booking link you can share anywhere."],
    ["Live dashboard", "Track bookings, sales volume and commissions in real time."],
    ["Work remotely", "No office, no fixed hours — promote from your phone."],
  ];
  return (
    <PublicLayout>
      <Section className="pt-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Remote Sales Executive program</p>
            <h1 className="mt-3 text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Turn your network into steady income</h1>
            <p className="mt-5 max-w-[46ch] text-muted-foreground">
              Register, pay a one-time {fee} activation fee, and receive your unique promo code instantly after payment is verified.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild variant="hero" className="h-auto px-6 py-3"><Link to="/auth" search={{ mode: "signup" }}>Register now — {fee}</Link></Button>
              <Button asChild variant="heroOutline" className="h-auto px-6 py-3"><Link to="/auth">I already have an account</Link></Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {perks.map(([t, d]) => (
              <div key={t} className="glass rounded-2xl p-5">
                <h3 className="text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section>
        <div className="glass rounded-3xl p-8">
          <h2 className="text-2xl font-medium">Example earnings</h2>
          <p className="mt-2 text-sm text-muted-foreground">Bring 10 guests a month booking 2 nights in a {naira(45000)} room → {naira(10 * 2 * 45000)} in sales → <span className="text-primary">{naira((10 * 2 * 45000 * (s?.commission_rate ?? 5)) / 100)} commission</span>.</p>
        </div>
      </Section>
    </PublicLayout>
  );
}
