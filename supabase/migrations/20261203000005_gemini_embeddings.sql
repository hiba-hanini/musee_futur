-- ============================================================================
-- Musée du Futur — Migration 005 : Gemini Embeddings
-- Retire les vecteurs de l'ancien fournisseur avant l'activation de Gemini.
-- ============================================================================

ALTER TABLE public.documents
  ADD COLUMN IF NOT EXISTS embedding_provider text,
  ADD COLUMN IF NOT EXISTS embedding_model text,
  ADD COLUMN IF NOT EXISTS embedding_dimension integer;

ALTER TABLE public.documents
  ADD CONSTRAINT documents_embedding_dimension_check
  CHECK (
    embedding_dimension IS NULL
    OR embedding_dimension = 1536
  );

-- Invalidate all previous provider vectors; they must be regenerated through
-- gemini-embedding-001 / 1536 before search can use them.
UPDATE public.document_chunks
SET
  embedding = NULL,
  metadata = COALESCE(metadata, '{}'::jsonb)
    || '{"embedding_provider":"invalidated","embedding_model":"legacy-mixed-provider","embedding_dimension":null}'::jsonb;

UPDATE public.documents
SET
  processing_status = CASE
    WHEN processing_status = 'failed' THEN 'failed'
    ELSE 'uploaded'
  END,
  embedding_provider = NULL,
  embedding_model = NULL,
  embedding_dimension = NULL;

CREATE OR REPLACE FUNCTION public.match_document_chunks(
  query_embedding vector(1536),
  match_count integer DEFAULT 8,
  match_threshold double precision DEFAULT 0.55,
  filter_exhibition_id uuid DEFAULT NULL,
  filter_document_id uuid DEFAULT NULL,
  embedding_provider text DEFAULT 'gemini',
  embedding_model text DEFAULT 'gemini-embedding-001'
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
    AND d.embedding_provider = embedding_provider
    AND d.embedding_model = embedding_model
    AND d.embedding_dimension = 1536
    AND dc.metadata->>'embedding_provider' = embedding_provider
    AND dc.metadata->>'embedding_model' = embedding_model
    AND (dc.metadata->>'embedding_dimension')::integer = 1536
    AND (filter_document_id IS NULL OR dc.document_id = filter_document_id)
    AND (filter_exhibition_id IS NULL OR d.exhibition_id = filter_exhibition_id)
    AND 1 - (dc.embedding <=> query_embedding) >= match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
$$;
