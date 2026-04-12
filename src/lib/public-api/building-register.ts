import type { BuildingRegisterInfo } from "@/types/index";
import { isMockMode, mockFetchBuildingRegister } from "./mock/index";
import { fetchPublicApi } from "./client";
import { safeParseXml } from "./parser";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// 국토교통부 건축물대장 표제부 API
const API_URL =
  "http://apis.data.go.kr/1613000/ArchPmsService_v2/getApBuildingLedgerTitleInfo";
const CACHE_NAME = "building-register";

// data.go.kr XML 응답 원본 구조
type RawBuildingItem = {
  etDong?: string;
  grndFlrCnt?: number;
  ugrndFlrCnt?: number;
  archArea?: number;
  mainPurpsCdNm?: string;
  useAprDay?: string;
  platPlcNm?: string;
};

type RawBuildingResponse = {
  response?: {
    body?: {
      items?: {
        item?: RawBuildingItem | RawBuildingItem[];
      };
    };
  };
};

function transform(raw: RawBuildingResponse): BuildingRegisterInfo | null {
  const item = raw.response?.body?.items?.item;
  if (!item) return null;

  // 단일 항목 또는 배열 처리
  const first = Array.isArray(item) ? item[0] : item;
  if (!first) return null;

  return {
    floors: first.grndFlrCnt,
    undergroundFloors: first.ugrndFlrCnt,
    totalArea: first.archArea,
    mainUsage: first.mainPurpsCdNm,
    builtYear: first.useAprDay
      ? parseInt(first.useAprDay.slice(0, 4), 10)
      : undefined,
    address: first.platPlcNm,
  };
}

export async function fetchBuildingRegister(
  address: string,
): Promise<BuildingRegisterInfo | null> {
  if (isMockMode()) return mockFetchBuildingRegister(address);

  const params = { sigunguCd: "", bjdongCd: "", bun: "", ji: "", address };
  const cacheKey = buildCacheKey({ address });
  const cached = await getCachedResponse<BuildingRegisterInfo>(
    CACHE_NAME,
    cacheKey,
  );
  if (cached) return cached;

  try {
    const xml = await fetchPublicApi(API_URL, {
      ...params,
      serviceKey: process.env.PUBLIC_DATA_SERVICE_KEY ?? "",
      numOfRows: "1",
      pageNo: "1",
      type: "xml",
    });
    const parsed = safeParseXml<RawBuildingResponse>(xml);
    if (!parsed) return null;

    const result = transform(parsed);
    if (result) await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchBuildingRegister] 실패:", e);
    return null;
  }
}
