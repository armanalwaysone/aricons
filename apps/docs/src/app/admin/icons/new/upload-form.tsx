
"use client";

import { useState, type FormEvent } from "react";

export default function UploadForm() {
  const [name, setName] = useState("");
  const [regular, setRegular] = useState("");
  const [solid, setSolid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const svgs: Record<string, string> = {};

      for (const [style, svg] of Object.entries({ regular, solid })) {
        if (!svg.trim()) continue;

        if (!svg.trim().startsWith("<svg")) {
          throw new Error(`${style} SVG code is invalid.`);
        }

        if (svg.length > 500000) {
          throw new Error(`${style} SVG exceeds 500 KB.`);
        }

        svgs[style] = svg.trim();
      }

      if (Object.keys(svgs).length === 0) {
        throw new Error("Paste at least one SVG code.");
      }

      const response = await fetch("/api/admin/icons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim().toLowerCase(),
          svgs
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed.");
      }

      setSuccess("SVG uploaded successfully.");
      setName("");
      setRegular("");
      setSolid("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-2 block text-sm font-semibold">Icon Name</label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="shopping-bag"
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          className="w-full rounded-xl border border-[#e8e5f0] px-4 py-3 outline-none focus:border-[#7049e8]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">Regular SVG</label>
        <textarea
          value={regular}
          onChange={(event) => setRegular(event.target.value)}
          placeholder="Paste Regular SVG code here..."
          rows={7}
          className="w-full rounded-xl border border-[#e8e5f0] p-4 font-mono text-xs outline-none focus:border-[#7049e8]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">Solid SVG</label>
        <textarea
          value={solid}
          onChange={(event) => setSolid(event.target.value)}
          placeholder="Paste Solid SVG code here..."
          rows={7}
          className="w-full rounded-xl border border-[#e8e5f0] p-4 font-mono text-xs outline-none focus:border-[#7049e8]"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">{success}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-linear-to-r from-[#7049e8] to-[#3978f6] px-6 py-3 font-semibold text-white transition hover:opacity-70 disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Icon"}
      </button>
    </form>
  );
}
