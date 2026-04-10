-- ============================================================
-- 00005_create_sale_assumptions.sql
-- sale_assumptions 테이블: 매각 가정
-- ============================================================

-- sale_price_method enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'sale_price_method') THEN
    CREATE TYPE public.sale_price_method AS ENUM (
      'annual_growth_rate',  -- 연 상승률 기반
      'exit_cap_rate',       -- Exit Cap Rate 기반
      'manual'               -- 직접 입력
    );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.sale_assumptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id           UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  holding_period_years  INTEGER NOT NULL DEFAULT 5,
  sale_price_method     public.sale_price_method NOT NULL DEFAULT 'annual_growth_rate',
  annual_growth_rate    DECIMAL(5, 3) NOT NULL DEFAULT 0,
  exit_cap_rate         DECIMAL(5, 3) NOT NULL DEFAULT 0,
  manual_sale_price     BIGINT NOT NULL DEFAULT 0
);

-- ── 인덱스 ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS sale_assumptions_property_id_idx ON public.sale_assumptions(property_id);

-- ── RLS ────────────────────────────────────────────────────
ALTER TABLE public.sale_assumptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sale_assumptions_select_own"
  ON public.sale_assumptions FOR SELECT
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "sale_assumptions_insert_own"
  ON public.sale_assumptions FOR INSERT
  WITH CHECK (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "sale_assumptions_update_own"
  ON public.sale_assumptions FOR UPDATE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "sale_assumptions_delete_own"
  ON public.sale_assumptions FOR DELETE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );
