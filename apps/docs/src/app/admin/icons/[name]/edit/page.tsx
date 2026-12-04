"use client";

import { useEffect, useState } from "react";

type IconData = {
  category: string;
  tags: string[];
};

export default function EditIconForm({ name }: { name: string }) {
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadIcon() {
      try {
        const response = await fetch("/api/admin/icons", {
          cache: "no-store"
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load icons.");
        }

        const icon = data.icons.find(
          (item: { name: string } & IconData) => item.name === name
        );

        if (!icon) {
          throw new Error("Icon not found.");
        }

        setCategory(icon.category);
        setTags(icon.tags.filter((tag: string) => tag !== name).join(", "));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load icon.");
      } finally {
        setLoading(false);
      }
    }

    loadIcon();
  }, [name]);

  async function saveIcon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/icons", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          oldName: name,
          name: name,
          category: category.trim(),
          tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update icon.");
      }

      setMessage("Icon updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#64748b]">Loading icon...</p>;
  }

  return (
    <form
      onSubmit={saveIcon}
      className="space-y-5 rounded-2xl border border-[#e8e5f0] bg-white p-6"
    >
      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}

      <div>
        <label className="mb-2 block text-sm font-medium">Icon Name</label>
        <input
          value={name}
          disabled
          className="w-full rounded-lg border border-[#e8e5f0] bg-[#f7f6fc] px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Category</label>
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          required
          className="w-full rounded-lg border border-[#e8e5f0] px-4 py-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Custom Tags</label>
        <input
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="ecommerce, store, shopping"
          className="w-full rounded-lg border border-[#e8e5f0] px-4 py-3"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-gradient-to-r from-[#7049e8] to-[#3978f6] px-6 py-3 font-semibold text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}