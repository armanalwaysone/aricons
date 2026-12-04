import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/admin-auth";
import IconsManager from "./icons-manager";

export const instant = false;

export default async function IconsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(token)) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#f7f6fc] p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/admin"
          className="text-sm font-medium text-[#7049e8]"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8 mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#0f172a]">
              Manage Icons
            </h1>
            <p className="mt-2 text-sm text-[#64748b]">
              Manage, edit, delete and reorder your icon library.
            </p>
          </div>

          <Link
            href="/admin/icons/new"
            className="rounded-xl bg-gradient-to-r from-[#7049e8] to-[#3978f6] px-5 py-3 text-sm font-semibold text-white hover:opacity-70"
          >
            + Add Icon
          </Link>
        </div>

        <IconsManager />
      </div>
    </main>
  );
}