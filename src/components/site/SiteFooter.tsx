import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center lg:px-10">
        <p>© {new Date().getFullYear()} BFSSQUARE Hotel &amp; Bar, Sagamu. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/become-agent" className="hover:text-foreground">Agent program</Link>
          <Link to="/contact" className="hover:text-foreground">Contact</Link>
          <Link to="/auth" className="hover:text-foreground">Login</Link>
        </div>
      </div>
    </footer>
  );
}
