import type { ZoningInfo } from "@/types/index";
import { isMockMode, mockFetchZoning } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 용도지역지구 WMS API (V-World)
const API_URL = "http://apis.data.go.kr/1613000/LandUseService/getLandUseInfo";
const CACHE_NAME = "zoning";

// 용도지역별 법정 용적률/건폐율 상한 (2026년 기준)
const ZONING_LIMITS: Record<string, { far: number; bcr: number }> = {
  제1종전용주거지역: { far: 100, bcr: 50 },
  제2종전용주거지역: { far: 150, bcr: 50 },
  제1종일반주거지역: { far: 200, bcr: 60 },
  제2종일반주거지역: { far: 250, bcr: 60 },
  제3종일반주거지역: { far: 300, bcr: 50 },
  준주거지역: { far: 500, bcr: 60 },
  중심상업지역: { far: 1500, bcr: 90 },
  일반상업지역: { far: 800, bcr: 60 },
  근린상업지역: { far: 900, bcr: 70 },
  유통상업지역: { far: 1100, bcr: 80 },
  전용공업지역: { far: 300, bcr: 70 },
  일반공업지역: { far: 350, bcr: 70 },
  준공업지역: { far: 400, bcr: 70 },
  보전녹지지역: { far: 80, bcr: 20 },
  생산녹지지역: { far: 100, bcr: 20 },
  자연녹지지역: { far: 100, bcr: 20 },
};

type RawZoningItem = {
  prposAreaDstrcNm?: string;
};

type RawZoningResponse = {
  response?: {
    body?: {
      items?: {
        item?: RawZoningItem | RawZoningItem[];
      };
    };
  };
};

function transform(raw: RawZoningResponse): ZoningInfo | null {
  const item = raw.response?.body?.items?.item;
  if (!item) return null;

  const first = Array.isArray(item) ? item[0] : item;
  if (!first?.prposAreaDstrcNm) return null;

  const zoningType = first.prposAreaDstrcNm;
  const limits = ZONING_LIMITS[zoningType];

  return {
    zoningType,
    farLimit: limits?.far,
    bcrLimit: limits?.bcr,
  };
}

export async function fetchZoning(
  lat: number,
  lng: number,
): Promise<ZoningInfo | null> {
  if (isMockMode()) return mockFetchZoning(lat, lng);

  const cacheKey = buildCacheKey({ lat, lng });
  const cached = await getCachedResponse<ZoningInfo>(CACHE_NAME, cacheKey);
  if (cached) return cached;

  try {
    const xml = await fetchPublicApi(API_URL, {
      serviceKey: process.env.PUBLIC_DATA_SERVICE_KEY ?? "",
      numOfRows: "5",
      pageNo: "1",
      prjCoordSys: "EPSG:4326",
      posX: String(lng),
      posY: String(lat),
    });
    const parsed = safeParseXml<RawZoningResponse>(xml);
    if (!parsed) return null;

    const result = transform(parsed);
    if (result) await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchZoning] 실패:", e);
    return null;
  }
}
