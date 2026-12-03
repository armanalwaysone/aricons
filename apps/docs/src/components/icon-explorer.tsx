
"use client";

import { useMemo, useState } from "react";
import { icons } from "@/data/icons";

export default function IconExplorer() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState("regular");
  const [selected, setSelected] = useState<string | null>(null);
  const [size, setSize] = useState(48);
  const [color, setColor] = useState("#7049e8");
  const [copied, setCopied] = useState(false);

  const prefix =
    style === "regular"
      ? "ar"
      : style === "thin"
        ? "ar-thin"
        : "ar-bold";

  const filteredIcons = useMemo(() => {
    const search = query.toLowerCase().trim();

    return icons
      .filter((icon) => icon.styles.includes(style))
      .filter((icon) => {
        if (!search) return true;

        return (
          icon.name.toLowerCase().includes(search) ||
          icon.category.toLowerCase().includes(search) ||
          icon.tags.some((tag) =>
            tag.toLowerCase().includes(search)
          )
        );
      })
      .slice(0, 50);
  }, [query, style]);

  const selectedIcon = icons.find(
    (icon) => icon.name === selected
  );

  const copyClass = async () => {
    if (!selectedIcon) return;

    await navigator.clipboard.writeText(
      `<i class="${prefix} ${selectedIcon.name}"></i>`
    );

    setCopied(true);
  };

  return (
    <section id="icons" className="mx-auto max-w-7xl px-5 py-20">
      <div className="text-center">
        <p className="text-sm font-semibold text-ar-primary">
          ICON EXPLORER
        </p>

        <h2 className="mt-3 text-3xl font-bold tracking-tight">
          Find your perfect icon
        </h2>

        <p className="mt-3 text-ar-muted">
          Search by icon name, category or keyword.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-2xl">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search icons, tags, keywords..."
          className="w-full rounded-xl border border-ar-border bg-white px-5 py-4 text-sm outline-none transition focus:border-ar-primary focus:ring-4 focus:ring-purple-500/10"
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {["regular", "thin", "bold"].map((item) => (
            <button
              key={item}
              onClick={() => setStyle(item)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                style === item
                  ? "bg-ar-primary text-white"
                  : "border border-ar-border bg-white text-ar-muted"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <p className="text-sm text-ar-muted">
          {filteredIcons.length} icons
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {filteredIcons.map((icon) => (
          <button
            key={icon.name}
            onClick={() => {
              setSelected(icon.name);
              setCopied(false);
              setSize(48);
              setColor("#7049e8");
            }}
            className="group rounded-xl border border-ar-border bg-white p-5 text-center transition hover:-translate-y-1 hover:border-ar-primary/40 hover:shadow-lg hover:shadow-purple-500/5"
          >
            <i
              className={`${prefix} ${icon.name} text-3xl text-ar-foreground`}
              aria-hidden="true"
            />

            <p className="mt-4 text-sm font-medium">
              {icon.name}
            </p>

            <p className="mt-2 text-xs text-ar-muted">
              View details
            </p>
          </button>
        ))}
      </div>

      {filteredIcons.length === 0 && (
        <div className="py-20 text-center">
          <p className="font-semibold">No icons found</p>
          <p className="mt-2 text-sm text-ar-muted">
            Try another name or keyword.
          </p>
        </div>
      )}

      {selectedIcon && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedIcon.name} icon details`}
            className="relative w-full max-w-lg rounded-2xl border border-ar-border bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              onClick={() => setSelected(null)}
              aria-label="Close dialog"
              className="absolute right-5 top-5 rounded-lg px-3 py-2 text-ar-muted hover:bg-ar-surface"
            >
              ✕
            </button>

            <p className="text-xs font-semibold tracking-widest text-ar-primary">
              ICON PREVIEW
            </p>

            <h3 className="mt-2 text-2xl font-bold capitalize">
              {selectedIcon.name}
            </h3>

            <p className="mt-1 text-sm text-ar-muted">
              {selectedIcon.category}
            </p>

            <div className="my-7 flex h-48 items-center justify-center rounded-2xl border border-ar-border bg-ar-surface">
              <i
                className={`${prefix} ${selectedIcon.name}`}
                style={{ fontSize: `${size}px`, color }}
                aria-hidden="true"
              />
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-3 text-sm font-semibold">
                  Icon Style
                </p>

                <div className="flex gap-2">
                  {["regular", "thin", "bold"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setStyle(item)}
                      className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize ${
                        style === item
                          ? "border-ar-primary bg-ar-primary text-white"
                          : "border-ar-border"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 flex justify-between text-sm">
                  <span className="font-semibold">Icon Size</span>
                  <span className="text-ar-muted">{size}px</span>
                </div>

                <input
                  type="range"
                  min="16"
                  max="120"
                  value={size}
                  onChange={(event) =>
                    setSize(Number(event.target.value))
                  }
                  className="w-full accent-ar-primary"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  Icon Color
                </span>

                <input
                  type="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-ar-border"
                />
              </div>

              <div className="rounded-lg border border-ar-border bg-ar-surface p-3">
                <code className="break-all text-sm">
                  {`<i class="${prefix} ${selectedIcon.name}"></i>`}
                </code>
              </div>

              <button
                onClick={copyClass}
                className="w-full rounded-xl bg-ar-primary px-5 py-3.5 text-sm font-semibold text-white"
              >
                {copied ? "Copied Successfully!" : "Copy Class Name"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
