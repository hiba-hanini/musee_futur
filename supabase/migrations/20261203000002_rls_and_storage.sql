-- ============================================================================
-- Musée du Futur — Migration 002 : Sécurité RLS & Supabase Storage
-- ============================================================================

-- Fonction d'aide pour l'autorisation administrateur.
-- Dans ce POC, seuls les conservateurs/administrateurs disposent d'un compte
-- Supabase Auth (aucune inscription publique). Pour un environnement multi-rôles,
-- vérifier par exemple : (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'.
CREATE OR REPLACE FUNCTION public.is_museum_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.role() = 'authenticated';
$$;

-- Activation de Row Level Security sur toutes les tables
ALTER TABLE public.exhibitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Politiques RLS : exhibitions
-- ============================================================================
DROP POLICY IF EXISTS "Public can view published exhibitions" ON public.exhibitions;
CREATE POLICY "Public can view published exhibitions"
  ON public.exhibitions
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Admins can view all exhibitions" ON public.exhibitions;
CREATE POLICY "Admins can view all exhibitions"
  ON public.exhibitions
  FOR SELECT
  TO authenticated
  USING (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can insert exhibitions" ON public.exhibitions;
CREATE POLICY "Admins can insert exhibitions"
  ON public.exhibitions
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can update exhibitions" ON public.exhibitions;
CREATE POLICY "Admins can update exhibitions"
  ON public.exhibitions
  FOR UPDATE
  TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can delete exhibitions" ON public.exhibitions;
CREATE POLICY "Admins can delete exhibitions"
  ON public.exhibitions
  FOR DELETE
  TO authenticated
  USING (public.is_museum_admin());

-- ============================================================================
-- Politiques RLS : artifacts
-- ============================================================================
DROP POLICY IF EXISTS "Public can view artifacts of published exhibitions" ON public.artifacts;
CREATE POLICY "Public can view artifacts of published exhibitions"
  ON public.artifacts
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.exhibitions e
      WHERE e.id = artifacts.exhibition_id
        AND e.status = 'published'
    )
  );

DROP POLICY IF EXISTS "Admins can view all artifacts" ON public.artifacts;
CREATE POLICY "Admins can view all artifacts"
  ON public.artifacts
  FOR SELECT
  TO authenticated
  USING (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can insert artifacts" ON public.artifacts;
CREATE POLICY "Admins can insert artifacts"
  ON public.artifacts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can update artifacts" ON public.artifacts;
CREATE POLICY "Admins can update artifacts"
  ON public.artifacts
  FOR UPDATE
  TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can delete artifacts" ON public.artifacts;
CREATE POLICY "Admins can delete artifacts"
  ON public.artifacts
  FOR DELETE
  TO authenticated
  USING (public.is_museum_admin());

-- ============================================================================
-- Politiques RLS : documents
-- ============================================================================
DROP POLICY IF EXISTS "Public can view documents of published exhibitions" ON public.documents;
CREATE POLICY "Public can view documents of published exhibitions"
  ON public.documents
  FOR SELECT
  TO anon, authenticated
  USING (
    (
      exhibition_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.exhibitions e
        WHERE e.id = documents.exhibition_id
          AND e.status = 'published'
      )
    )
    OR
    (
      artifact_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.artifacts a
        JOIN public.exhibitions e ON e.id = a.exhibition_id
        WHERE a.id = documents.artifact_id
          AND e.status = 'published'
      )
    )
  );

DROP POLICY IF EXISTS "Admins can view all documents" ON public.documents;
CREATE POLICY "Admins can view all documents"
  ON public.documents
  FOR SELECT
  TO authenticated
  USING (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can insert documents" ON public.documents;
CREATE POLICY "Admins can insert documents"
  ON public.documents
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can update documents" ON public.documents;
CREATE POLICY "Admins can update documents"
  ON public.documents
  FOR UPDATE
  TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

DROP POLICY IF EXISTS "Admins can delete documents" ON public.documents;
CREATE POLICY "Admins can delete documents"
  ON public.documents
  FOR DELETE
  TO authenticated
  USING (public.is_museum_admin());

-- ============================================================================
-- Politiques RLS : document_chunks
-- ============================================================================
DROP POLICY IF EXISTS "Admins can manage document chunks" ON public.document_chunks;
CREATE POLICY "Admins can manage document chunks"
  ON public.document_chunks
  FOR ALL
  TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

-- ============================================================================
-- Supabase Storage : Buckets & Politiques
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'museum-media',
    'museum-media',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'museum-documents',
    'museum-documents',
    true,
    20971520,
    ARRAY['application/pdf', 'text/plain']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read museum-media" ON storage.objects;
CREATE POLICY "Public read museum-media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'museum-media');

DROP POLICY IF EXISTS "Admins write museum-media" ON storage.objects;
CREATE POLICY "Admins write museum-media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'museum-media' AND public.is_museum_admin());

DROP POLICY IF EXISTS "Admins update museum-media" ON storage.objects;
CREATE POLICY "Admins update museum-media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'museum-media' AND public.is_museum_admin())
  WITH CHECK (bucket_id = 'museum-media' AND public.is_museum_admin());

DROP POLICY IF EXISTS "Admins delete museum-media" ON storage.objects;
CREATE POLICY "Admins delete museum-media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'museum-media' AND public.is_museum_admin());

DROP POLICY IF EXISTS "Public read museum-documents" ON storage.objects;
CREATE POLICY "Public read museum-documents"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'museum-documents');

DROP POLICY IF EXISTS "Admins write museum-documents" ON storage.objects;
CREATE POLICY "Admins write museum-documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'museum-documents' AND public.is_museum_admin());

DROP POLICY IF EXISTS "Admins update museum-documents" ON storage.objects;
CREATE POLICY "Admins update museum-documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'museum-documents' AND public.is_museum_admin())
  WITH CHECK (bucket_id = 'museum-documents' AND public.is_museum_admin());

DROP POLICY IF EXISTS "Admins delete museum-documents" ON storage.objects;
CREATE POLICY "Admins delete museum-documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'museum-documents' AND public.is_museum_admin());
