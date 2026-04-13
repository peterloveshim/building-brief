import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateAnalysisPDFPuppeteer } from "@/lib/pdf/generate";
import type { PDFReportData } from "@/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");

  if (!propertyId) {
    return NextResponse.json(
      { error: "propertyId 파라미터가 필요합니다." },
      { status: 400 },
    );
  }

  const supabase = await createClient();

  // 인증 확인
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  // 매물 정보 조회
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("*")
    .eq("id", propertyId)
    .single();

  if (propertyError || !property) {
    return NextResponse.json(
      { error: "매물 정보를 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  // 분석 결과 조회
  const { data: analysisResult, error: analysisError } = await supabase
    .from("analysis_results")
    .select("*")
    .eq("property_id", propertyId)
    .order("calculated_at", { ascending: false })
    .limit(1)
    .single();

  if (analysisError || !analysisResult) {
    return NextResponse.json(
      { error: "분석 결과가 없습니다. 먼저 분석을 실행해주세요." },
      { status: 404 },
    );
  }

  // 임대 호실 조회
  const { data: leaseUnits } = await supabase
    .from("lease_units")
    .select("*")
    .eq("property_id", propertyId);

  // 금융 조건 조회
  const { data: financingData } = await supabase
    .from("financing_conditions")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  // 매각 가정 조회
  const { data: saleAssumption } = await supabase
    .from("sale_assumptions")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  if (!saleAssumption) {
    return NextResponse.json(
      { error: "매각 가정 데이터를 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  const pdfData: PDFReportData = {
    // Supabase에서 반환된 property는 nullable 필드가 있으므로 캐스팅
    property: property as unknown as PDFReportData["property"],
    leaseUnits: (leaseUnits ?? []) as unknown as PDFReportData["leaseUnits"],
    financing: financingData as unknown as PDFReportData["financing"],
    saleAssumption:
      saleAssumption as unknown as PDFReportData["saleAssumption"],
    analysisOutput: {
      cap_rate: analysisResult.cap_rate,
      cash_on_cash_return: analysisResult.cash_on_cash_return,
      irr: analysisResult.irr,
      npv: analysisResult.npv,
      monthly_cash_flow: analysisResult.monthly_cash_flow,
      dscr: analysisResult.dscr,
      annual_cash_flows: analysisResult.annual_cash_flows as never,
      tax_details: analysisResult.tax_details as never,
      acquisition_cost: 0,
    },
  };

  try {
    const pdfBuffer = await generateAnalysisPDFPuppeteer(pdfData);
    // Buffer를 Uint8Array로 변환하여 Web API와 호환
    const uint8Array = new Uint8Array(pdfBuffer);

    const address = property.address ?? "building";
    const safeAddress = address.replace(/[^a-zA-Z0-9가-힣]/g, "_").slice(0, 30);

    return new NextResponse(uint8Array, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`BuildingBrief_${safeAddress}.pdf`)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[PDF Generation Error]", err);
    return NextResponse.json(
      { error: "PDF 생성 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
