import { NextResponse } from "next/server";
import { z } from "zod";

const querySchema = z.object({
  query: z.string().min(1),
});

// Kakao 주소 검색 API 응답 타입
type KakaoAddressDocument = {
  address_name: string;
  road_address: { address_name: string } | null;
  address: { address_name: string } | null;
};

type KakaoAddressResponse = {
  documents: KakaoAddressDocument[];
  meta: { total_count: number };
};

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const parseResult = querySchema.safeParse({
    query: searchParams.get("query"),
  });

  if (!parseResult.success) {
    return NextResponse.json(
      { error: "query 파라미터가 필요합니다.", code: "INVALID_PARAMS" },
      { status: 400 },
    );
  }

  const { query } = parseResult.data;
  const kakaoKey = process.env.KAKAO_REST_API_KEY;

  if (!kakaoKey) {
    return NextResponse.json({ data: [] }, { status: 200 });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5_000);

    // Kakao 주소 검색 API (서버 사이드 — KA 헤더 필수)
    const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const url = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(query)}&size=10`;
    const res = await fetch(url, {
      headers: {
        Authorization: `KakaoAK ${kakaoKey}`,
        KA: `sdk/1.0 os/web origin/${origin}`,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errText = await res.text();
      console.warn("[address/search] Kakao API 오류:", res.status, errText);
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const json: KakaoAddressResponse = await res.json();

    const data = json.documents.map((doc) => ({
      roadAddress: doc.road_address?.address_name ?? doc.address_name,
      jibunAddress: doc.address?.address_name ?? "",
    }));

    return NextResponse.json({ data }, { status: 200 });
  } catch (e) {
    console.warn("[address/search] 실패:", e);
    return NextResponse.json({ data: [] }, { status: 200 });
  }
}
