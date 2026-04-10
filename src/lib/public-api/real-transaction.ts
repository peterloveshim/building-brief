import type { RealTransactionItem } from "@/types/index";
import { isMockMode, mockFetchRealTransactions } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 건축물 매매 실거래가 API
const API_URL =
  "http://apis.data.go.kr/1613000/RTMSDataSvcNrgTrade/getRTMSDataSvcNrgTrade";
const CACHE_NAME = "real-transaction";

type RawTradeItem = {
  dealAmount?: string;
  excluUseAr?: number;
  floor?: string;
  dealYear?: string;
  dealMonth?: string;
  buildingType?: string;
};

type RawTradeResponse = {
  response?: {
    body?: {
      items?: {
        item?: RawTradeItem | RawTradeItem[];
      };
      totalCount?: number;
    };
  };
};

function parsePrice(raw?: string): number {
  if (!raw) return 0;
  // "4,200,000" → 4200000 (단위: 만원) → × 10000 → 원
  return parseInt(raw.replace(/,/g, ""), 10) * 10000;
}

function formatContractDate(year?: string, month?: string): string {
  if (!year || !month) return "";
  return `${year}-${month.padStart(2, "0")}`;
}

function transform(raw: RawTradeResponse): RealTransactionItem[] {
  const item = raw.response?.body?.items?.item;
  if (!item) return [];

  const items = Array.isArray(item) ? item : [item];

  return items
    .map((i) => ({
      price: parsePrice(i.dealAmount),
      area: i.excluUseAr ?? 0,
      floor: i.floor ? parseInt(i.floor.trim(), 10) : undefined,
      contractDate: formatContractDate(i.dealYear, i.dealMonth),
      buildingType: i.buildingType,
    }))
    .filter((i) => i.price > 0 && i.area > 0);
}

export async function fetchRealTransactions(
  lat: number,
  lng: number,
  radius: number = 500,
): Promise<RealTransactionItem[]> {
  if (isMockMode()) return mockFetchRealTransactions(lat, lng, radius);

  const cacheKey = buildCacheKey({ lat, lng, radius });
  const cached = await getCachedResponse<RealTransactionItem[]>(
    CACHE_NAME,
    cacheKey,
  );
  if (cached) return cached;

  try {
    const xml = await fetchPublicApi(API_URL, {
      serviceKey: process.env.PUBLIC_DATA_SERVICE_KEY ?? "",
      numOfRows: "10",
      pageNo: "1",
      posX: String(lng),
      posY: String(lat),
      radius: String(radius),
    });
    const parsed = safeParseXml<RawTradeResponse>(xml);
    if (!parsed) return [];

    const result = transform(parsed);
    if (result.length > 0)
      await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchRealTransactions] 실패:", e);
    return [];
  }
}
