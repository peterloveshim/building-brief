-- ============================================================
-- 00012_add_analysis_results_unique.sql
-- analysis_results 테이블 property_id UNIQUE 제약조건 추가
-- upsert(onConflict: "property_id") 정상 동작을 위해 필요
-- ============================================================

ALTER TABLE public.analysis_results
  ADD CONSTRAINT analysis_results_property_id_key UNIQUE (property_id);
