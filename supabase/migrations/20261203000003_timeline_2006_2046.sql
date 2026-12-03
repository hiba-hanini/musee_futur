-- ============================================================================
-- MUSEUM 2006–2046 — Migration 003 : Chronologie & Zones d'Exploration
-- ============================================================================

-- Extension des expositions avec métadonnées temporelles et spatiales
ALTER TABLE public.exhibitions
  ADD COLUMN IF NOT EXISTS era_start INTEGER NOT NULL DEFAULT 2026 CHECK (era_start BETWEEN 2006 AND 2046),
  ADD COLUMN IF NOT EXISTS era_end INTEGER NOT NULL DEFAULT 2030 CHECK (era_end BETWEEN 2006 AND 2046 AND era_end >= era_start),
  ADD COLUMN IF NOT EXISTS zone_code TEXT NOT NULL DEFAULT 'AI LAB',
  ADD COLUMN IF NOT EXISTS is_speculative BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS map_x INTEGER NOT NULL DEFAULT 50 CHECK (map_x BETWEEN 5 AND 95),
  ADD COLUMN IF NOT EXISTS map_y INTEGER NOT NULL DEFAULT 50 CHECK (map_y BETWEEN 5 AND 95);

CREATE INDEX IF NOT EXISTS idx_exhibitions_era_range
  ON public.exhibitions (era_start, era_end);

CREATE INDEX IF NOT EXISTS idx_exhibitions_zone_code
  ON public.exhibitions (zone_code);

-- ============================================================================
-- Table : timeline_milestones (Parcours chronologique 2006–2046)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.timeline_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_code TEXT NOT NULL UNIQUE CHECK (period_code ~ '^[0-9]{4}-[0-9]{4}$'),
  year_start INTEGER NOT NULL CHECK (year_start BETWEEN 2006 AND 2046),
  year_end INTEGER NOT NULL CHECK (year_end BETWEEN 2006 AND 2046 AND year_end >= year_start),
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 2),
  subtitle TEXT NOT NULL DEFAULT '',
  narrative TEXT NOT NULL CHECK (char_length(trim(narrative)) >= 10),
  innovations JSONB NOT NULL DEFAULT '[]'::jsonb,
  visual_url TEXT NOT NULL,
  is_speculative BOOLEAN NOT NULL DEFAULT false,
  exhibition_id UUID REFERENCES public.exhibitions(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_timeline_milestones_sort
  ON public.timeline_milestones (sort_order ASC, year_start ASC);

CREATE INDEX IF NOT EXISTS idx_timeline_milestones_exhibition
  ON public.timeline_milestones (exhibition_id);

DROP TRIGGER IF EXISTS trg_timeline_milestones_updated_at ON public.timeline_milestones;
CREATE TRIGGER trg_timeline_milestones_updated_at
  BEFORE UPDATE ON public.timeline_milestones
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.timeline_milestones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view timeline milestones" ON public.timeline_milestones;
CREATE POLICY "Public can view timeline milestones"
  ON public.timeline_milestones
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage timeline milestones" ON public.timeline_milestones;
CREATE POLICY "Admins can manage timeline milestones"
  ON public.timeline_milestones
  FOR ALL
  TO authenticated
  USING (public.is_museum_admin())
  WITH CHECK (public.is_museum_admin());
