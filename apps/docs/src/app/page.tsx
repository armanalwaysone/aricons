import Link from "next/link";
import IconExplorer from "@/components/icon-explorer";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-ar-border bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ar-primary text-lg font-bold text-white">
              A
            </span>
            <span className="text-xl font-bold tracking-tight">
              aricons<span className="text-ar-primary">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-ar-muted md:flex">
            <Link href="/icons">Icons</Link>
            <Link href="/docs">Documentation</Link>
            <Link href="/about">About</Link>
          </div>

          <Link
            href="/docs"
            className="rounded-lg bg-ar-primary px-4 py-2.5 text-sm font-semibold text-white"
          >
            Get Started
          </Link>
        </nav>
      </header>

      <section className="relative overflow-hidden px-5 py-28 sm:py-36">
        <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-purple-400/20 blur-[100px]" />

        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-ar-border bg-ar-surface px-4 py-2 text-xs font-semibold text-ar-primary">
            <span className="h-2 w-2 rounded-full bg-ar-primary" />
            THE MODERN ICON FONT LIBRARY
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
            Icons that make
            <span className="block bg-gradient-to-r from-ar-primary to-ar-secondary bg-clip-text text-transparent">
              development beautiful.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-ar-muted sm:text-lg">
            A modern, lightweight and customizable icon font library.
            Designed for developers who want simplicity and freedom.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/icons"
              className="rounded-xl bg-ar-primary px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-500/20"
            >
              Explore Icons
            </Link>

            <Link
              href="/docs"
              className="rounded-xl border border-ar-border bg-white px-7 py-3.5 text-sm font-semibold text-ar-foreground"
            >
              Read Documentation
            </Link>
          </div>

          <div className="mx-auto mt-16 max-w-2xl rounded-2xl border border-ar-border bg-ar-surface p-4 text-left shadow-xl shadow-purple-500/5">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-ar-muted">
                example.html
              </span>
            </div>

            <code className="block overflow-x-auto py-3 text-sm leading-8">
              <span className="text-ar-primary">&lt;i</span>{" "}
              <span className="text-blue-600">class</span>=
              <span className="text-green-700">"ar shop"</span>
              <span className="text-ar-primary">&gt;&lt;/i&gt;</span>
            </code>
          </div>
        </div>
      </section>

      <IconExplorer />

      <section className="border-t border-ar-border bg-ar-surface px-5 py-20">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-ar-primary">
            Built for developers
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight">
            Everything you need. Nothing you don't.
          </h2>

          <div className="mt-12 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Lightweight",
                description: "Use optimized WOFF2 icon fonts."
              },
              {
                title: "Customizable",
                description: "Style icons using your own CSS."
              },
              {
                title: "Developer Friendly",
                description: "Simple classes and easy integration."
              }
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-ar-border bg-white p-7"
              >
                <h3 className="text-lg font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-ar-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-ar-border px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-ar-muted sm:flex-row">
          <span>© 2026 aricons. All rights reserved.</span>
          <span>Built for developers.</span>
        </div>
      </footer>
    </main>
  );
}