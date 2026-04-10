// 마지막 요청 시각 (Rate Limiting용 모듈 변수)
let lastRequestTime = 0;

const TIMEOUT_MS = 5_000; // 5초 타임아웃
const MIN_INTERVAL_MS = 100; // 요청 간 최소 100ms
const MAX_RETRIES = 3;

// 지수 백오프 딜레이 (1s, 2s, 4s)
const backoffDelay = (attempt: number): Promise<void> =>
  new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt)));

/**
 * 공공데이터 포털 API 호출 공통 클라이언트
 * - 100ms Rate Limiting
 * - 10초 타임아웃
 * - 실패 시 최대 3회 지수 백오프 재시도
 * @returns XML 문자열
 */
export async function fetchPublicApi(
  url: string,
  params: Record<string, string>,
): Promise<string> {
  // Rate Limiting: 마지막 요청으로부터 100ms 미만이면 대기
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_INTERVAL_MS) {
    await new Promise((r) => setTimeout(r, MIN_INTERVAL_MS - elapsed));
  }

  const searchParams = new URLSearchParams(params);
  const fullUrl = `${url}?${searchParams.toString()}`;

  let lastError: Error = new Error("알 수 없는 오류");

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      lastRequestTime = Date.now();

      const response = await fetch(fullUrl, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.text();
    } catch (error) {
      clearTimeout(timeoutId);
      lastError = error instanceof Error ? error : new Error(String(error));

      // 마지막 시도가 아니면 백오프 후 재시도
      if (attempt < MAX_RETRIES - 1) {
        await backoffDelay(attempt);
      }
    }
  }

  throw lastError;
}
