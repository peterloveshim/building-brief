-- ============================================================
-- 00011_add_unique_property_id_constraints.sql
-- financing_conditions, sale_assumptions 테이블에
-- property_id UNIQUE 제약조건 추가
-- upsert(onConflict: "property_id") 정상 동작을 위해 필요
-- ============================================================

-- financing_conditions: property_id 유니크 제약
ALTER TABLE public.financing_conditions
  ADD CONSTRAINT financing_conditions_property_id_key UNIQUE (property_id);

-- sale_assumptions: property_id 유니크 제약
ALTER TABLE public.sale_assumptions
  ADD CONSTRAINT sale_assumptions_property_id_key UNIQUE (property_id);

-- analysis_results: property_id 유니크 제약
ALTER TABLE public.analysis_results
  ADD CONSTRAINT analysis_results_property_id_key UNIQUE (property_id);
