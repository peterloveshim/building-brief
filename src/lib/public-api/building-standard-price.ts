import type { BuildingStandardPriceInfo } from "@/types/index";
import { isMockMode, mockFetchBuildingStandardPrice } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 건물 시가표준액 API
const API_URL =
  "http://apis.data.go.kr/1613000/ArchPmsService_v2/getApBuildingStandardPriceInfo";
const CACHE_NAME = "building-standard-price";

type RawStandardPriceItem = {
  stdPrice?: number;
};

type RawStandardPriceResponse = {
  response?: {
    body?: {
      items?: {
        item?: RawStandardPriceItem | RawStandardPriceItem[];
      };
    };
  };
};

function transform(
  raw: RawStandardPriceResponse,
): BuildingStandardPriceInfo | null {
  const item = raw.response?.body?.items?.item;
  if (!item) return null;

  const first = Array.isArray(item) ? item[0] : item;
  if (!first) return null;

  // stdPrice는 원/㎡ 단위 — 총액은 reference-data/actions.ts에서 건축면적과 곱해 계산
  return {
    standardPricePerSqm: first.stdPrice,
  };
}

export async function fetchBuildingStandardPrice(
  address: string,
): Promise<BuildingStandardPriceInfo | null> {
  if (isMockMode()) return mockFetchBuildingStandardPrice(address);

  const cacheKey = buildCacheKey({ address });
  const cached = await getCachedResponse<BuildingStandardPriceInfo>(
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
    const parsed = safeParseXml<RawStandardPriceResponse>(xml);
    if (!parsed) return null;

    const result = transform(parsed);
    if (result) await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchBuildingStandardPrice] 실패:", e);
    return null;
  }
}
