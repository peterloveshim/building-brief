import type { LandRegisterInfo } from "@/types/index";
import { isMockMode, mockFetchLandRegister } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 토지대장 API
const API_URL = "http://apis.data.go.kr/1611923/ladfrlList/ladfrlList";
const CACHE_NAME = "land-register";

type RawLandItem = {
  lndcgrCodeNm?: string;
  lndpclAr?: number;
  pnu?: string;
  ldCode?: string;
};

type RawLandResponse = {
  ladfrlList?: {
    ladfrl?: RawLandItem | RawLandItem[];
  };
};

function transform(raw: RawLandResponse): LandRegisterInfo | null {
  const item = raw.ladfrlList?.ladfrl;
  if (!item) return null;

  const first = Array.isArray(item) ? item[0] : item;
  if (!first) return null;

  return {
    landArea: first.lndpclAr,
    landCategory: first.lndcgrCodeNm,
  };
}

export async function fetchLandRegister(
  address: string,
): Promise<LandRegisterInfo | null> {
  if (isMockMode()) return mockFetchLandRegister(address);

  const cacheKey = buildCacheKey({ address });
  const cached = await getCachedResponse<LandRegisterInfo>(
    CACHE_NAME,
    cacheKey,
  );
  if (cached) return cached;

  try {
    const xml = await fetchPublicApi(API_URL, {
      serviceKey: process.env.PUBLIC_DATA_SERVICE_KEY ?? "",
      numOfRows: "1",
      pageNo: "1",
      addr: address,
    });
    const parsed = safeParseXml<RawLandResponse>(xml);
    if (!parsed) return null;

    const result = transform(parsed);
    if (result) await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchLandRegister] 실패:", e);
    return null;
  }
}
