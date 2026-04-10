-- ============================================================
-- 00007_create_public_data_cache.sql
-- public_data_cache 테이블: 공공데이터 API 응답 캐싱
-- service_role 전용 접근 (일반 사용자 전면 차단)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.public_data_cache (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  api_name     TEXT        NOT NULL,
  request_key  TEXT        NOT NULL,
  response_data JSONB      NOT NULL,
  cached_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at   TIMESTAMPTZ NOT NULL,
  CONSTRAINT public_data_cache_unique UNIQUE (api_name, request_key)
);

-- ── 인덱스 ─────────────────────────────────────────────────
-- 캐시 조회 성능 최적화
CREATE INDEX IF NOT EXISTS public_data_cache_api_key_idx
  ON public.public_data_cache (api_name, request_key);

-- 만료 항목 정리를 위한 인덱스
CREATE INDEX IF NOT EXISTS public_data_cache_expires_idx
  ON public.public_data_cache (expires_at);

-- ── RLS ────────────────────────────────────────────────────
-- service_role만 접근 가능 (일반 사용자 정책 없음 = 전면 차단)
ALTER TABLE public.public_data_cache ENABLE ROW LEVEL SECURITY;
