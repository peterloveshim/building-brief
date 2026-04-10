import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { fetchBuildingInfo } from "@/components/reference-data/actions";

const querySchema = z.object({
  address: z.string().min(1),
});

export async function GET(request: Request): Promise<NextResponse> {
  // 쿼리 파라미터 파싱
  const { searchParams } = new URL(request.url);
  const parseResult = querySchema.safeParse({
    address: searchParams.get("address"),
  });

  if (!parseResult.success) {
    return NextResponse.json(
      { error: "address 파라미터가 필요합니다.", code: "INVALID_PARAMS" },
      { status: 400 },
    );
  }

  // 인증 확인
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "인증이 필요합니다.", code: "UNAUTHORIZED" },
      { status: 401 },
    );
  }

  const { address } = parseResult.data;
  const result = await fetchBuildingInfo(address);

  if ("error" in result) {
    return NextResponse.json(
      { error: result.error, code: "ADDRESS_NOT_FOUND" },
      { status: 422 },
    );
  }

  return NextResponse.json({ data: result.data }, { status: 200 });
}
