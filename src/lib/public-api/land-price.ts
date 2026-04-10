import type { LandPriceInfo } from "@/types/index";
import { isMockMode, mockFetchLandPrice } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 개별공시지가 API
const API_URL = "http://apis.data.go.kr/1611923/lnadPcafList/lnadPcafList";
const CACHE_NAME = "land-price";

type RawLandPriceItem = {
  pblntfPclnd?: number;
  stdrYear?: string;
};

type RawLandPriceResponse = {
  lnadPcafList?: {
    lnadPcaf?: RawLandPriceItem | RawLandPriceItem[];
  };
};

function transform(raw: RawLandPriceResponse): LandPriceInfo | null {
  const item = raw.lnadPcafList?.lnadPcaf;
  if (!item) return null;

  const first = Array.isArray(item) ? item[0] : item;
  if (!first) return null;

  return {
    officialLandPrice: first.pblntfPclnd,
    priceYear: first.stdrYear ? parseInt(first.stdrYear, 10) : undefined,
  };
}

export async function fetchLandPrice(
  address: string,
): Promise<LandPriceInfo | null> {
  if (isMockMode()) return mockFetchLandPrice(address);

  const cacheKey = buildCacheKey({ address });
  const cached = await getCachedResponse<LandPriceInfo>(CACHE_NAME, cacheKey);
  if (cached) return cached;

  try {
    const xml = await fetchPublicApi(API_URL, {
      serviceKey: process.env.PUBLIC_DATA_SERVICE_KEY ?? "",
      numOfRows: "1",
      pageNo: "1",
      addr: address,
    });
    const parsed = safeParseXml<RawLandPriceResponse>(xml);
    if (!parsed) return null;

    const result = transform(parsed);
    if (result) await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchLandPrice] 실패:", e);
    return null;
  }
}
