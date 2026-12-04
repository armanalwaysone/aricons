
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UploadForm from "./upload-form";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/admin-auth";

export const instant = false;
export default async function NewIconPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(token)) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#f7f6fc] p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin" className="text-sm font-medium text-[#7049e8]">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 rounded-2xl border border-[#e8e5f0] bg-white p-6 md:p-8">
          <h1 className="mb-2 text-2xl font-bold text-[#0f172a]">
            Add New Icon
          </h1>
          <p className="mb-8 text-sm text-[#64748b]">
            Upload SVG versions and configure icon metadata.
          </p>

          <UploadForm />
        </div>
      </div>
    </main>
  );
}
