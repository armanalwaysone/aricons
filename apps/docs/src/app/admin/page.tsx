
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ADMIN_COOKIE,
  verifyAdminSession
} from "@/lib/admin-auth";

export const instant = false;
// export const runtime = "nodejs";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(token)) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#f7f6fc] p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#0f172a]">
              aricons Admin
            </h1>
            <p className="mt-2 text-sm text-[#64748b]">
              Manage your icon library
            </p>
          </div>
          <form action="/api/admin/logout" method="POST">
            <button className="rounded-xl border border-[#e8e5f0] bg-white px-5 py-3 text-sm font-semibold text-[#0f172a] hover:opacity-70">
              Logout
            </button>
          </form>
        </header>
        
        <div className="mb-8 flex flex-wrap gap-3">
        <Link
            href="/admin/icons/new"
            className="rounded-xl bg-gradient-to-r from-[#7049e8] to-[#3978f6] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-70"
        >
            + Add New Icon
        </Link>

        <Link
            href="/admin/icons"
            className="rounded-xl border border-[#e8e5f0] bg-white px-6 py-3 text-sm font-semibold text-[#0f172a] transition hover:opacity-70"
        >
            Manage All Icons
        </Link>
        </div>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Total Icons",
              description: "View and manage all SVG icons"
            },
            {
              title: "Add New Icon",
              description: "Upload and configure a new SVG"
            },
            {
              title: "Categories & Tags",
              description: "Manage icon categories and custom tags"
            }
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#e8e5f0] bg-white p-6"
            >
              <h2 className="text-lg font-bold text-[#0f172a]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-[#64748b]">
                {item.description}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border border-[#e8e5f0] bg-white p-6">
          <h2 className="text-xl font-bold text-[#0f172a]">
            Icon Management
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            SVG list, serial ordering, drag and drop, edit and delete
            controls will be added here.
          </p>
        </section>
      </div>
    </main>
  );
}
