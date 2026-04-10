-- ============================================================
-- 00006_create_analysis_results.sql
-- analysis_results 테이블: 수익률 계산 결과
-- ============================================================

CREATE TABLE IF NOT EXISTS public.analysis_results (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id         UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  cap_rate            DECIMAL(6, 4) NOT NULL DEFAULT 0,
  cash_on_cash_return DECIMAL(6, 4) NOT NULL DEFAULT 0,
  irr                 DECIMAL(6, 4) NOT NULL DEFAULT 0,
  npv                 BIGINT NOT NULL DEFAULT 0,
  monthly_cash_flow   INTEGER NOT NULL DEFAULT 0,
  dscr                DECIMAL(6, 4) NOT NULL DEFAULT 0,
  -- annual_cash_flows: CashFlow[] JSON 구조
  -- [{ year, gross_rental_income, vacancy_loss, operating_expenses,
  --    net_operating_income, debt_service, net_cash_flow }]
  annual_cash_flows   JSONB NOT NULL DEFAULT '[]',
  -- tax_details: TaxDetails JSON 구조
  -- { property_tax, rental_income_tax, transfer_tax, total_tax }
  tax_details         JSONB NOT NULL DEFAULT '{}',
  calculated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 인덱스 ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS analysis_results_property_id_idx ON public.analysis_results(property_id);
CREATE INDEX IF NOT EXISTS analysis_results_calculated_at_idx ON public.analysis_results(calculated_at DESC);

-- ── RLS ────────────────────────────────────────────────────
ALTER TABLE public.analysis_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "analysis_results_select_own"
  ON public.analysis_results FOR SELECT
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "analysis_results_insert_own"
  ON public.analysis_results FOR INSERT
  WITH CHECK (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "analysis_results_update_own"
  ON public.analysis_results FOR UPDATE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "analysis_results_delete_own"
  ON public.analysis_results FOR DELETE
  USING (
    property_id IN (
      SELECT id FROM public.properties WHERE user_id = auth.uid()
    )
  );
