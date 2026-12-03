-- ============================================================================
-- Musée du Futur — Migration 001 : Schéma initial & préparation pgvector
-- ============================================================================

-- Extensions requises
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Fonction générique pour maintenir updated_at à jour
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- Table : exhibitions
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.exhibitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 2),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  cover_image_url TEXT NOT NULL,
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_exhibitions_status ON public.exhibitions (status);
CREATE INDEX IF NOT EXISTS idx_exhibitions_category ON public.exhibitions (category);
CREATE INDEX IF NOT EXISTS idx_exhibitions_created_at ON public.exhibitions (created_at DESC);

DROP TRIGGER IF EXISTS trg_exhibitions_updated_at ON public.exhibitions;
CREATE TRIGGER trg_exhibitions_updated_at
  BEFORE UPDATE ON public.exhibitions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Table : artifacts
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id UUID NOT NULL REFERENCES public.exhibitions(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 2),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  historical_period TEXT NOT NULL CHECK (char_length(trim(historical_period)) >= 2),
  image_url TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_artifacts_exhibition_id ON public.artifacts (exhibition_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_category ON public.artifacts (category);
CREATE INDEX IF NOT EXISTS idx_artifacts_created_at ON public.artifacts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_artifacts_metadata_gin ON public.artifacts USING gin (metadata);

DROP TRIGGER IF EXISTS trg_artifacts_updated_at ON public.artifacts;
CREATE TRIGGER trg_artifacts_updated_at
  BEFORE UPDATE ON public.artifacts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Table : documents
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id UUID REFERENCES public.exhibitions(id) ON DELETE CASCADE,
  artifact_id UUID REFERENCES public.artifacts(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 2),
  description TEXT NOT NULL DEFAULT '',
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'txt')),
  content TEXT,
  processing_status TEXT NOT NULL DEFAULT 'uploaded'
    CHECK (processing_status IN ('pending', 'uploaded', 'extracted', 'chunked', 'indexed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT documents_association_required CHECK (exhibition_id IS NOT NULL OR artifact_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_documents_exhibition_id ON public.documents (exhibition_id);
CREATE INDEX IF NOT EXISTS idx_documents_artifact_id ON public.documents (artifact_id);
CREATE INDEX IF NOT EXISTS idx_documents_processing_status ON public.documents (processing_status);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON public.documents (created_at DESC);

-- Validation cohérente des associations exposition / œuvre :
-- Si un document est associé à la fois à une exposition ET à une œuvre,
-- l'œuvre doit appartenir à cette même exposition.
CREATE OR REPLACE FUNCTION public.validate_document_associations()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_artifact_exhibition_id UUID;
BEGIN
  IF NEW.exhibition_id IS NULL AND NEW.artifact_id IS NULL THEN
    RAISE EXCEPTION 'Un document doit être associé à une exposition, à une œuvre, ou aux deux.';
  END IF;

  IF NEW.artifact_id IS NOT NULL AND NEW.exhibition_id IS NOT NULL THEN
    SELECT exhibition_id
      INTO v_artifact_exhibition_id
      FROM public.artifacts
      WHERE id = NEW.artifact_id;

    IF v_artifact_exhibition_id IS NULL THEN
      RAISE EXCEPTION 'Œuvre introuvable pour artifact_id = %', NEW.artifact_id;
    END IF;

    IF v_artifact_exhibition_id <> NEW.exhibition_id THEN
      RAISE EXCEPTION 'Incohérence d''association : l''œuvre (%) appartient à l''exposition (%) et non à (%)',
        NEW.artifact_id, v_artifact_exhibition_id, NEW.exhibition_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_documents_validate_associations ON public.documents;
CREATE TRIGGER trg_documents_validate_associations
  BEFORE INSERT OR UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_document_associations();

DROP TRIGGER IF EXISTS trg_documents_updated_at ON public.documents;
CREATE TRIGGER trg_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Table : document_chunks (Fondation RAG + pgvector)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL CHECK (chunk_index >= 0),
  content TEXT NOT NULL CHECK (char_length(trim(content)) > 0),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Dimension 1536 standard (compatible OpenAI text-embedding-3-small, etc.)
  -- Nullable car la génération des embeddings est réservée à la phase RAG ultérieure.
  embedding VECTOR(1536),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT document_chunks_unique_index UNIQUE (document_id, chunk_index)
);

CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id ON public.document_chunks (document_id);
CREATE INDEX IF NOT EXISTS idx_document_chunks_metadata_gin ON public.document_chunks USING gin (metadata);

-- Index vectoriel HNSW prêt pour la recherche sémantique cosinus via pgvector
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding_hnsw
  ON public.document_chunks
  USING hnsw (embedding vector_cosine_ops);
