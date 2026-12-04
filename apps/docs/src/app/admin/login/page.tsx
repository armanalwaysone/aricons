
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed.");
        return;
      }

      router.replace("/admin");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f6fc] px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl border border-[#e8e5f0] bg-white p-8 shadow-xl"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7049e8] to-[#3978f6] text-2xl font-bold text-white">
            A
          </div>
          <h1 className="text-2xl font-bold text-[#0f172a]">
            aricons Admin
          </h1>
          <p className="mt-2 text-sm text-[#64748b]">
            Sign in to manage your icon library
          </p>
        </div>

        <label className="mb-2 block text-sm font-semibold text-[#0f172a]">
          Admin Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your admin password"
          autoComplete="current-password"
          required
          className="w-full rounded-xl border border-[#e8e5f0] px-4 py-3 text-sm outline-none transition focus:border-[#7049e8] focus:ring-2 focus:ring-[#7049e8]/15"
        />

        {error && (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !password}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#7049e8] to-[#3978f6] py-3 font-semibold text-white transition hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
