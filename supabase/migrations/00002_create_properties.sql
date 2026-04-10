-- ============================================================
-- 00002_create_properties.sql
-- properties 테이블: 매물 정보
-- ============================================================

CREATE TABLE IF NOT EXISTS public.properties (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  address              TEXT NOT NULL,
  purchase_price       BIGINT NOT NULL DEFAULT 0,
  land_area            DECIMAL(10, 2) NOT NULL DEFAULT 0,
  building_area        DECIMAL(10, 2) NOT NULL DEFAULT 0,
  floors               INTEGER NOT NULL DEFAULT 1,
  usage_type           TEXT,
  built_year           INTEGER,
  zoning               TEXT,
  far_limit            DECIMAL(5, 2),
  bcr_limit            DECIMAL(5, 2),
  official_land_price  BIGINT DEFAULT 0,
  is_favorite          BOOLEAN NOT NULL DEFAULT FALSE,
  tags                 TEXT[] NOT NULL DEFAULT '{}',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── updated_at 자동 갱신 ───────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER properties_set_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── 인덱스 ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS properties_user_id_idx ON public.properties(user_id);

-- ── RLS ────────────────────────────────────────────────────
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "properties_select_own"
  ON public.properties FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "properties_insert_own"
  ON public.properties FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "properties_update_own"
  ON public.properties FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "properties_delete_own"
  ON public.properties FOR DELETE
  USING (user_id = auth.uid());
