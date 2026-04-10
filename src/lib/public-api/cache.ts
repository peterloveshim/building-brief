import { createServiceClient } from "@/lib/supabase/server";
import type { Json } from "@/types/supabase";

/**
 * 캐시 키 생성 — 파라미터 키를 정렬하여 순서 무관하게 동일 키 보장
 */
export function buildCacheKey(params: Record<string, unknown>): string {
  const sorted = Object.keys(params)
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {});
  return Buffer.from(JSON.stringify(sorted)).toString("base64");
}

/**
 * 캐시에서 응답 조회
 * - 만료된 캐시는 null 반환
 * - 모든 예외는 catch 후 null 반환 (절대 throw 안 함)
 */
export async function getCachedResponse<T>(
  apiName: string,
  requestKey: string,
): Promise<T | null> {
  try {
    const supabase = await createServiceClient();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("public_data_cache")
      .select("response_data")
      .eq("api_name", apiName)
      .eq("request_key", requestKey)
      .gt("expires_at", now)
      .maybeSingle();

    if (error || !data) return null;

    return data.response_data as T;
  } catch {
    return null;
  }
}

/**
 * 캐시에 응답 저장
 * - upsert 사용 (UNIQUE 제약 활용)
 * - 실패 시 console.warn만 출력하고 절대 throw 안 함
 */
export async function setCachedResponse(
  apiName: string,
  requestKey: string,
  data: unknown,
  ttlHours = 24,
): Promise<void> {
  try {
    const supabase = await createServiceClient();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);

    const { error } = await supabase.from("public_data_cache").upsert(
      {
        api_name: apiName,
        request_key: requestKey,
        response_data: data as Json,
        cached_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      },
      { onConflict: "api_name,request_key" },
    );

    if (error) {
      console.warn(`[cache] 저장 실패 (${apiName}):`, error.message);
    }
  } catch (e) {
    console.warn(`[cache] 저장 중 예외 (${apiName}):`, e);
  }
}
