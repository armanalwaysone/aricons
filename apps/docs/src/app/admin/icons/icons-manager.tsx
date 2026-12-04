"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type IconItem = {
  serial: number;
  name: string;
  category: string;
  tags: string[];
  styles: string[];
};

export default function IconsManager() {
  const [icons, setIcons] = useState<IconItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [originalOrder, setOriginalOrder] = useState<string[]>([]);
  const [dragged, setDragged] = useState<number | null>(null);

  const hasChanges =
    JSON.stringify(icons.map((icon) => icon.name)) !==
    JSON.stringify(originalOrder);

  async function loadIcons() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/icons", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load icons.");
      }

      setIcons(data.icons);
      setOriginalOrder(data.icons.map((icon: IconItem) => icon.name));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIcons();
  }, []);

  function moveIcon(targetIndex: number) {
    if (dragged === null || dragged === targetIndex) return;

    setIcons((current) => {
      const updated = [...current];
      const [item] = updated.splice(dragged, 1);
      updated.splice(targetIndex, 0, item);

      return updated.map((icon, index) => ({
        ...icon,
        serial: index + 1,
      }));
    });

    setDragged(null);
    setMessage("");
  }

  async function saveOrder() {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/icons", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          order: icons.map((icon) => icon.name),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save order.");
      }

      setOriginalOrder(icons.map((icon) => icon.name));
      setMessage("Icon order saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save order.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteIcon(name: string) {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/icons", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed.");
      }

      setMessage(`${name} deleted successfully.`);
      await loadIcons();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="py-12 text-center text-[#64748b]">
        Loading icons...
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e8e5f0] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e5f0] p-5">
        <div>
          <h2 className="font-semibold text-[#0f172a]">Icon Library</h2>
          <p className="mt-1 text-sm text-[#64748b]">
            {icons.length} icons available
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadIcons}
            disabled={saving}
            className="rounded-lg border border-[#e8e5f0] px-4 py-2 text-sm hover:opacity-70 disabled:opacity-50"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={saveOrder}
            disabled={!hasChanges || saving || icons.length === 0}
            className="rounded-lg bg-gradient-to-r from-[#7049e8] to-[#3978f6] px-4 py-2 text-sm font-semibold text-white hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving..." : "Save Order"}
          </button>
        </div>
      </div>

      {error && (
        <p className="border-b border-red-100 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p className="border-b border-green-100 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </p>
      )}

      {icons.length === 0 ? (
        <p className="p-10 text-center text-sm text-[#64748b]">
          No icons found.
        </p>
      ) : (
        <div>
          {icons.map((icon, index) => (
            <div
              key={icon.name}
              draggable={!saving}
              onDragStart={() => setDragged(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => moveIcon(index)}
              onDragEnd={() => setDragged(null)}
              className={`flex flex-wrap items-center gap-4 border-b border-[#e8e5f0] p-4 transition last:border-0 hover:bg-[#f7f6fc] ${
                dragged === index ? "opacity-40" : ""
              }`}
            >
              <span className="w-8 text-sm font-semibold text-[#64748b]">
                {index + 1}.
              </span>

              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f6fc] text-xl">
                <i className={`ar ${icon.name}`} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#0f172a]">
                  {icon.name}
                </p>
                <p className="mt-1 text-xs text-[#64748b]">
                  {icon.category} · {icon.styles.join(", ")}
                </p>
              </div>

              <span className="text-xs text-[#64748b]">
                {icon.tags.length} tags
              </span>

              <div className="flex items-center gap-2">
                <span className="cursor-grab px-2 text-lg text-[#94a3b8]">
                  ⠿
                </span>
                <Link
                href={`/admin/icons/${encodeURIComponent(icon.name)}/edit`}
                className="rounded-lg border border-[#7049e8] px-3 py-2 text-xs font-medium text-[#7049e8] transition hover:bg-[#f3efff]"
                >
                Edit
                </Link>

                <button
                  type="button"
                  onClick={() => deleteIcon(icon.name)}
                  disabled={saving}
                  className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}