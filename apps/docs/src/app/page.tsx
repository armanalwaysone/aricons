
"use client";

import { useMemo, useState } from "react";
import iconCatalog from "aricons/metadata";

type IconItem = {
  name: string;
  category: string;
  tags: string[];
  unicode: Record<string, number>;
  styles: string[];
};

const catalog = iconCatalog as {
  name: string;
  version: string;
  total: number;
  icons: IconItem[];
};

const styleClasses = {
  Regular: "ar",
  Solid: "ar-solid",
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedIcon, setSelectedIcon] = useState<IconItem | null>(null);
  const [popupStyle, setPopupStyle] = useState<"Regular" | "Solid">("Regular");
  const [iconSize, setIconSize] = useState(48);
  const [iconColor, setIconColor] = useState("#7049e8");
  const [copied, setCopied] = useState(false);

  const filteredIcons = useMemo(() => {
    const query = search.toLowerCase().trim();

    return catalog.icons
      .filter((icon) => {
        return (
          !query ||
          icon.name.toLowerCase().includes(query) ||
          (icon.tags || []).some((tag) =>
            tag.toLowerCase().includes(query)
          )
        );
      })
      .slice(0, 50);
  }, [search]);

  const copyClass = async (
    icon: IconItem,
    selectedStyle: "Regular" | "Solid" = "Regular"
  ) => {
    const className = `<i class="${styleClasses[selectedStyle]} ${icon.name}"></i>`;

    await navigator.clipboard.writeText(className);
    setCopied(true);

    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 lg:px-10">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 text-2xl font-bold text-white shadow-lg shadow-purple-500/20">
              ✦
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              ar<span className="text-purple-600">icons</span>
            </span>
          </a>

          <nav className="hidden items-center gap-2 md:flex">
            <a
              href="/"
              className="rounded-full bg-purple-50 px-6 py-3 text-sm font-semibold text-purple-700"
            >
              Home
            </a>
            <a
              href="#icons"
              className="rounded-full px-5 py-3 text-sm font-medium transition-opacity hover:opacity-70"
            >
              Icons
            </a>
            <a
              href="/docs"
              className="rounded-full px-5 py-3 text-sm font-medium transition-opacity hover:opacity-70"
            >
              Documentation
            </a>
            <a
              href="/about"
              className="rounded-full px-5 py-3 text-sm font-medium transition-opacity hover:opacity-70"
            >
              About
            </a>
          </nav>

          <a
            href="https://github.com/armanalwaysone/aricons"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-opacity hover:opacity-70"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#7138f5] via-[#5935ee] to-[#3285f7] px-5 py-20 text-center text-white sm:py-24">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-purple-300/20 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-blue-300/30 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium backdrop-blur-md">
            ✦ Modern Icon Library
          </div>

          <h1 className="text-5xl font-black tracking-tight sm:text-7xl lg:text-8xl">
            aricons
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-white/85 sm:text-xl">
            A modern, lightweight and customizable icon font library for
            developers. Beautiful icons, unlimited possibilities.
          </p>

          <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-purple-950/20 sm:flex-row sm:items-center sm:rounded-full">
            <div className="flex flex-1 items-center gap-3 px-4">
              <span className="text-2xl text-slate-900">⌕</span>
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  document.getElementById("icons")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                placeholder="Search icons... e.g. shop, cart, ecommerce"
                className="h-12 w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base"
              />
            </div>

            <button
              onClick={() => setSearch("")}
              className="rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition-opacity hover:opacity-70"
            >
              Clear
            </button>

            <button
              onClick={() =>
                document.getElementById("icons")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-3 text-sm font-bold text-white transition-opacity hover:opacity-70"
            >
              Search →
            </button>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {["Lightweight", "Easy to Use", "Fully Customizable"].map(
              (item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium backdrop-blur-md"
                >
                  ✦ {item}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <section
        id="icons"
        className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-14 lg:px-10"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-purple-600">▦</span>
              <h2 className="text-3xl font-extrabold tracking-tight">
                Icon Explorer
              </h2>
            </div>
            <p className="mt-2 text-slate-500">
              Browse and find the perfect icon for your project.
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <strong className="text-slate-900">
              {filteredIcons.length}
            </strong>{" "}
            icons
          </p>
          <button
            onClick={() => setSearch("")}
            className="text-sm font-semibold text-purple-600 hover:opacity-70"
          >
            Reset filters
          </button>
        </div>

        {filteredIcons.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {filteredIcons.map((icon) => {
              const cardStyle = icon.styles.includes("regular")
                ? "Regular"
                : "Solid";

              return (
                <button
                  key={icon.name}
                  onClick={() => {
                    setSelectedIcon(icon);
                    setPopupStyle(cardStyle);
                    setCopied(false);
                  }}
                  className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-purple-300 hover:bg-purple-50/50 hover:shadow-xl hover:shadow-purple-500/5"
                >
                  <i
                    className={`${styleClasses[cardStyle]} ${icon.name} text-[38px] text-slate-900 transition-colors group-hover:text-purple-600`}
                    aria-hidden="true"
                  />
                  <span className="mt-4 text-sm font-bold text-slate-900">
                    {icon.name}
                  </span>
                  <span className="mt-1 text-xs text-slate-400">
                    View details
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 py-20 text-center">
            <div className="text-4xl text-purple-500">⌕</div>
            <h3 className="mt-4 text-lg font-bold">No icons found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another icon name or search keyword.
            </p>
            <button
              onClick={() => setSearch("")}
              className="mt-5 rounded-full bg-purple-600 px-6 py-3 text-sm font-semibold text-white hover:opacity-70"
            >
              Clear Search
            </button>
          </div>
        )}
      </section>

      <section className="mx-auto mb-14 grid max-w-[1440px] grid-cols-2 gap-3 px-5 lg:grid-cols-4 lg:px-10">
        {[
          ["✧", `${catalog.total}+`, "Available Icons"],
          ["ϟ", "2 Styles", "Regular · Solid"],
          ["◇", "MIT License", "Open Source"],
          ["↗", "Lightweight", "Optimized for Performance"],
        ].map(([symbol, title, description]) => (
          <div
            key={title}
            className="flex items-center gap-4 rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-blue-50 p-5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-bold text-purple-600 shadow-sm">
              {symbol}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900">{title}</h3>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>
          </div>
        ))}
      </section>

      <footer className="border-t border-slate-100 bg-slate-50 px-5 py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
          <span className="font-bold text-slate-900">
            ar<span className="text-purple-600">icons</span>
          </span>
          <span>Modern icon library for developers.</span>
          <span>© 2027 aricons</span>
        </div>
      </footer>

      {selectedIcon && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedIcon(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-extrabold">
                  {selectedIcon.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Icon details and customization
                </p>
              </div>
              <button
                onClick={() => setSelectedIcon(null)}
                className="rounded-full bg-slate-100 px-4 py-2 text-xl hover:opacity-70"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <div className="mt-6 flex gap-2">
              {(["Regular", "Solid"] as const)
                .filter((item) =>
                  selectedIcon.styles.includes(item.toLowerCase())
                )
                .map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setPopupStyle(item);
                      setCopied(false);
                    }}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                      popupStyle === item
                        ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-purple-300"
                    }`}
                  >
                    {item}
                  </button>
                ))}
            </div>

            <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-blue-50">
              <i
                className={`${styleClasses[popupStyle]} ${selectedIcon.name}`}
                style={{ fontSize: iconSize, color: iconColor }}
                aria-hidden="true"
              />
              <span className="mt-5 font-bold text-slate-900">
                {selectedIcon.name}
              </span>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm font-semibold">
                  <label>Icon Size</label>
                  <span>{iconSize}px</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="120"
                  value={iconSize}
                  onChange={(e) => setIconSize(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold">Icon Color</label>
                <input
                  type="color"
                  value={iconColor}
                  onChange={(e) => setIconColor(e.target.value)}
                  className="h-10 w-16 cursor-pointer rounded-lg border-0"
                />
              </div>

              <div className="rounded-xl bg-slate-100 p-4">
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  HTML CLASS
                </p>
                <code className="break-all text-sm text-purple-700">
                  {`<i class="${styleClasses[popupStyle]} ${selectedIcon.name}"></i>`}
                </code>
              </div>

              <button
                onClick={() => copyClass(selectedIcon, popupStyle)}
                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-4 font-bold text-white shadow-lg shadow-purple-500/20 transition-opacity hover:opacity-70"
              >
                {copied ? "Copied Successfully ✓" : "Copy Class Name"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
