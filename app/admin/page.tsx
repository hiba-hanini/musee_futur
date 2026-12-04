import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminUser } from "@/lib/supabase/auth";
import { getAdminExhibitions } from "@/lib/services/exhibitions";
import { getAdminArtifacts } from "@/lib/services/artifacts";
import { getAdminDocuments } from "@/lib/services/documents";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Espace Administrateur",
};

export default async function AdminPage() {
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
