-- ============================================================
-- 00009_add_underground_floors.sql
-- properties 테이블에 지하 층수 컬럼 추가
-- ============================================================

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS underground_floors INTEGER DEFAULT 0;

COMMENT ON COLUMN public.properties.underground_floors IS '지하 층수 (예: 1 = 지하 1층, 2 = 지하 2층)';
