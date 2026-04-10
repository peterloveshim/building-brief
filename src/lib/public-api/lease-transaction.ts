import type { LeaseTransactionItem } from "@/types/index";
import { isMockMode, mockFetchLeaseTransactions } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 건축물 전월세 실거래가 API
const API_URL =
  "http://apis.data.go.kr/1613000/RTMSDataSvcSBLease/getRTMSDataSvcSBLease";
const CACHE_NAME = "lease-transaction";

type RawLeaseItem = {
  deposit?: string;
  monthlyRent?: string;
  excluUseAr?: number;
  contractType?: string;
  dealYear?: string;
  dealMonth?: string;
};

type RawLeaseResponse = {
  response?: {
    body?: {
      items?: {
        item?: RawLeaseItem | RawLeaseItem[];
      };
    };
  };
};

function parseAmount(raw?: string): number {
  if (!raw) return 0;
  // "4,500" → 4500 (단위: 만원) → × 10000 → 원
  return parseInt(raw.replace(/,/g, ""), 10) * 10000;
}

function formatContractDate(year?: string, month?: string): string {
  if (!year || !month) return "";
  return `${year}-${month.padStart(2, "0")}`;
}

function transform(raw: RawLeaseResponse): LeaseTransactionItem[] {
  const item = raw.response?.body?.items?.item;
  if (!item) return [];

  const items = Array.isArray(item) ? item : [item];

  return items
    .map((i) => ({
      deposit: i.deposit ? parseAmount(i.deposit) : undefined,
      monthlyRent: parseAmount(i.monthlyRent),
      area: i.excluUseAr ?? 0,
      contractDate: formatContractDate(i.dealYear, i.dealMonth),
    }))
    .filter((i) => i.area > 0);
}

export async function fetchLeaseTransactions(
  address: string,
): Promise<LeaseTransactionItem[]> {
  if (isMockMode()) return mockFetchLeaseTransactions(address);

  const cacheKey = buildCacheKey({ address });
  const cached = await getCachedResponse<LeaseTransactionItem[]>(
    CACHE_NAME,
    cacheKey,
  );
  if (cached) return cached;

  try {
    const xml = await fetchPublicApi(API_URL, {
      serviceKey: process.env.PUBLIC_DATA_SERVICE_KEY ?? "",
      numOfRows: "10",
      pageNo: "1",
      addr: address,
    });
    const parsed = safeParseXml<RawLeaseResponse>(xml);
    if (!parsed) return [];

    const result = transform(parsed);
    if (result.length > 0)
      await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchLeaseTransactions] 실패:", e);
    return [];
  }
}
