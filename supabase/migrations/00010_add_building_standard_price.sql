-- ============================================================
-- 00010_add_building_standard_price.sql
-- properties 테이블에 건물 시가표준액(총액) 컬럼 추가
-- 계산식: 원/㎡(API stdPrice) × 건축면적(㎡) = 총액(원)
-- ============================================================

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS building_standard_price BIGINT DEFAULT 0;

COMMENT ON COLUMN public.properties.building_standard_price IS '건물 시가표준액 총액(원) = stdPrice(원/㎡) × 건축면적(㎡). 재산세 계산에 사용.';
