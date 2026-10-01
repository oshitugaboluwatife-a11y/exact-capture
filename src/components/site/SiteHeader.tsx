import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

const nav = [
  { to: "/rooms", label: "Rooms" },
  { to: "/facilities", label: "Facilities & Bar" },
  { to: "/book", label: "Book a stay" },
  { to: "/become-agent", label: "Become a Sales Executive" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-xl bg-primary/90 font-display text-lg font-semibold text-primary-foreground">
        B
      </div>
      <div className="leading-tight">
        <p className="font-display text-base font-semibold tracking-tight">BFSSQUARE</p>
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Hotel &amp; Bar</p>
      </div>
    </Link>
  );
}

export function SiteHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-foreground/75 lg:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Button asChild variant="hero" size="sm" className="px-4">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link to="/auth" className="hidden text-sm text-foreground/75 hover:text-foreground sm:inline">
                Login
              </Link>
              <Button asChild variant="hero" size="sm" className="px-4">
                <Link to="/become-agent">Become an Agent</Link>
              </Button>
            </>
          )}
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="glass mx-6 mb-4 flex flex-col gap-3 rounded-2xl p-5 text-sm lg:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          {!user && <Link to="/auth" onClick={() => setOpen(false)}>Login</Link>}
        </nav>
      )}
    </header>
  );
}
