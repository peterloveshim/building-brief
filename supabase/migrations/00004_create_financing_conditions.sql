-- ============================================================
-- 00004_create_financing_conditions.sql
-- financing_conditions 테이블: 금융 조건
-- ============================================================

-- repayment_method enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'repayment_method') THEN
    CREATE TYPE public.repayment_method AS ENUM (
      'equal_principal',  -- 원금균등상환
      'equal_payment',    -- 원리금균등상환
      'bullet'            -- 만기일시상환
    );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.financing_conditions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id          UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  equity               BIGINT NOT NULL DEFAULT 0,
  loan_amount          BIGINT NOT NULL DEFAULT 0,
  interest_rate        DECIMAL(5, 3) NOT NULL DEFAULT 0,
  loan_term_months     INTEGER NOT NULL DEFAULT 0,
  grace_period_months  INTEGER NOT NULL DEFAULT 0,
  repayment_method     public.repayment_method NOT NULL DEFAULT 'equal_payment'
);

-- ── 인덱스 ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS financing_conditions_property_id_idx ON public.financing_conditions(property_id);

-- ── RLS ────────────────────────────────────────────────────
ALTER TABLE public.financing_conditions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "financing_conditions_select_own"
  ON public.financing_conditions FOR SELECT
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "financing_conditions_insert_own"
  ON public.financing_conditions FOR INSERT
  WITH CHECK (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "financing_conditions_update_own"
  ON public.financing_conditions FOR UPDATE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "financing_conditions_delete_own"
  ON public.financing_conditions FOR DELETE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );
