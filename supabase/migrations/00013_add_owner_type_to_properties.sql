-- ============================================================
-- 00013_add_owner_type_to_properties.sql
-- properties 테이블에 소유자 유형(owner_type) 컬럼 추가
-- individual: 개인 명의 (취득세 4.6%, 양도소득세, 개인 임대소득세)
-- corporation: 법인 명의 (취득세 4.6%~중과, 법인세)
-- ============================================================

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS owner_type TEXT NOT NULL DEFAULT 'individual'
  CHECK (owner_type IN ('individual', 'corporation'));

COMMENT ON COLUMN public.properties.owner_type IS '소유자 유형: individual(개인) | corporation(법인). 세금 계산 체계 분기에 사용.';
