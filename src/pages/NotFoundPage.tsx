import { useEffect } from "react";
import { Link } from "react-router-dom";
import { site } from "@/content/site";

export default function NotFoundPage() {
  useEffect(() => {
    document.title = `Not Found · ${site.name}`;
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-primary-soft">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-base text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        to="/"
        className="portfolio-button mt-8"
      >
        Return to portfolio
      </Link>
    </main>
  );
}
