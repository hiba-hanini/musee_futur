-- ============================================================================
-- Musée du Futur — Migration 004 : RAG Intelligence
-- ============================================================================

ALTER TABLE public.documents
  DROP CONSTRAINT IF EXISTS documents_file_type_check;

ALTER TABLE public.documents
  ADD CONSTRAINT documents_file_type_check
  CHECK (file_type IN ('pdf', 'txt', 'docx'));

ALTER TABLE public.documents
  DROP CONSTRAINT IF EXISTS documents_processing_status_check;

ALTER TABLE public.documents
  ADD CONSTRAINT documents_processing_status_check
  CHECK (processing_status IN (
    'pending', 'uploaded', 'processing', 'extracted',
    'chunked', 'indexed', 'failed'
  ));

CREATE OR REPLACE FUNCTION public.match_document_chunks(
  query_embedding vector(1536),
  match_count integer DEFAULT 8,
  match_threshold double precision DEFAULT 0.55,
  filter_exhibition_id uuid DEFAULT NULL,
  filter_document_id uuid DEFAULT NULL
)
RETURNS TABLE (
  chunk_id uuid,
  document_id uuid,
  document_title text,
  content text,
  metadata jsonb,
  similarity double precision
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    dc.id AS chunk_id,
    dc.document_id,
    d.title AS document_title,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM public.document_chunks dc
  JOIN public.documents d ON d.id = dc.document_id
  WHERE dc.embedding IS NOT NULL
    AND (filter_document_id IS NULL OR dc.document_id = filter_document_id)
    AND (
      filter_exhibition_id IS NULL
      OR d.exhibition_id = filter_exhibition_id
    )
    AND 1 - (dc.embedding <=> query_embedding) >= match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
$$;

CREATE TABLE IF NOT EXISTS public.document_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'completed'
    CHECK (status IN ('running', 'completed', 'failed')),
  summary text NOT NULL DEFAULT '',
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  problem_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.document_analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage document analyses" ON public.document_analyses;
CREATE POLICY "Admins can manage document analyses"
  ON public.document_analyses
  FOR ALL TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

CREATE TABLE IF NOT EXISTS public.document_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  analysis_id uuid REFERENCES public.document_analyses(id) ON DELETE CASCADE,
  type text NOT NULL,
  severity text NOT NULL DEFAULT 'medium'
    CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'modified')),
  passage text NOT NULL DEFAULT '',
  explanation text NOT NULL DEFAULT '',
  justification text NOT NULL DEFAULT '',
  recommendation text NOT NULL DEFAULT '',
  original_text text NOT NULL DEFAULT '',
  proposed_text text NOT NULL DEFAULT '',
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  page_reference text,
  decision_note text,
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.document_suggestions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage document suggestions" ON public.document_suggestions;
CREATE POLICY "Admins can manage document suggestions"
  ON public.document_suggestions
  FOR ALL TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

CREATE TABLE IF NOT EXISTS public.ai_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  document_id uuid REFERENCES public.documents(id) ON DELETE SET NULL,
  document_title text,
  status text NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_activity ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage AI activity" ON public.ai_activity;
CREATE POLICY "Admins can manage AI activity"
  ON public.ai_activity
  FOR ALL TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());

DROP TRIGGER IF EXISTS trg_document_analyses_updated_at ON public.document_analyses;
CREATE TRIGGER trg_document_analyses_updated_at
  BEFORE UPDATE ON public.document_analyses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_document_suggestions_updated_at ON public.document_suggestions;
CREATE TRIGGER trg_document_suggestions_updated_at
  BEFORE UPDATE ON public.document_suggestions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'museum-documents',
  'museum-documents',
  true,
  20971520,
  ARRAY[
    'application/pdf',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  allowed_mime_types = EXCLUDED.allowed_mime_types,
  file_size_limit = EXCLUDED.file_size_limit;
