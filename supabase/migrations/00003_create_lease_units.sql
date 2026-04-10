-- ============================================================
-- 00003_create_lease_units.sql
-- lease_units 테이블: 임대 호실 정보
-- ============================================================

CREATE TABLE IF NOT EXISTS public.lease_units (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id  UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  floor        INTEGER NOT NULL,
  unit_number  TEXT NOT NULL,
  area         DECIMAL(10, 2) NOT NULL DEFAULT 0,
  monthly_rent INTEGER NOT NULL DEFAULT 0,
  deposit      BIGINT NOT NULL DEFAULT 0,
  is_vacant    BOOLEAN NOT NULL DEFAULT FALSE
);

-- ── 인덱스 ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS lease_units_property_id_idx ON public.lease_units(property_id);

-- ── RLS ────────────────────────────────────────────────────
ALTER TABLE public.lease_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lease_units_select_own"
  ON public.lease_units FOR SELECT
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "lease_units_insert_own"
  ON public.lease_units FOR INSERT
  WITH CHECK (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "lease_units_update_own"
  ON public.lease_units FOR UPDATE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "lease_units_delete_own"
  ON public.lease_units FOR DELETE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );
