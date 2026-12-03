import { AdminShell } from "@/components/admin/admin-shell";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { requireAdminUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAdminExhibitions } from "@/lib/services/exhibitions";
import { getAdminArtifacts } from "@/lib/services/artifacts";
import { getAdminDocuments } from "@/lib/services/documents";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Espace Administrateur",
};

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-[#F6F6F6] px-4 py-12">
        <SupabaseSetupBanner />
      </div>
    );
  }

  const admin = await requireAdminUser();

  const [exhibitions, artifacts, documents] = await Promise.all([
    getAdminExhibitions(),
    getAdminArtifacts(),
    getAdminDocuments(),
  ]);

  return (
    <AdminShell
      adminEmail={admin.email}
      exhibitions={exhibitions}
      artifacts={artifacts}
      documents={documents}
    />
  );
}
