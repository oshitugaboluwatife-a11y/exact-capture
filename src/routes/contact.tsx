import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout, Section } from "@/components/site/PublicLayout";
import { HOTEL } from "@/lib/hotel";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Directions — BFSSQUARE Hotel & Bar" },
      { name: "description", content: "Address, phone and map for BFSSQUARE Hotel & Bar, Araromi, Sagamu, Ogun State." },
      { property: "og:title", content: "Contact BFSSQUARE Hotel & Bar" },
      { property: "og:description", content: "Find us in Araromi, Tollgate, Sagamu." },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <PublicLayout>
      <Section className="pt-6">
        <p className="eyebrow">Get in touch</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">Visit us in Sagamu</h1>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="glass space-y-5 rounded-2xl p-6">
            <div><p className="eyebrow">Address</p><p className="mt-1">{HOTEL.address}</p></div>
            <div><p className="eyebrow">Phone</p><a href={`tel:${HOTEL.phone}`} className="mt-1 block">{HOTEL.phone}</a></div>
            <div><p className="eyebrow">Email</p><a href={`mailto:${HOTEL.email}`} className="mt-1 block">{HOTEL.email}</a></div>
            <div><p className="eyebrow">Hours</p><p className="mt-1">Open 24 hours, 7 days</p></div>
          </div>
          <div className="glass overflow-hidden rounded-2xl p-2">
            <iframe title="Map" className="h-96 w-full rounded-xl" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(HOTEL.mapQuery)}&output=embed`} />
          </div>
        </div>
      </Section>
    </PublicLayout>
  );
}
