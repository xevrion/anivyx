import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col gap-2">
            <p className="font-display text-lg font-bold">ANIVYX</p>
            <p className="text-sm text-muted-foreground">
              Zero-friction anime & manga consumption
            </p>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <Link
              href="/anime"
              className="hover:text-foreground transition-colors"
            >
              Anime
            </Link>
            <Link
              href="/manga"
              className="hover:text-foreground transition-colors"
            >
              Manga
            </Link>
            <Link
              href="/profile"
              className="hover:text-foreground transition-colors"
            >
              Profile
            </Link>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Anivyx. Built for the modern viewer.</p>
        </div>
      </div>
    </footer>
  );
}

