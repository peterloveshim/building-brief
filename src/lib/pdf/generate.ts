import ReactPDF, { Font } from "@react-pdf/renderer";
import type { PDFReportData } from "@/types";
import { AnalysisReportDocument } from "@/components/pdf/AnalysisReportDocument";

// ── 한글 폰트 등록 ─────────────────────────────────────────
// Noto Sans KR (Google Fonts CDN) — 서버 사이드에서만 로드
let fontRegistered = false;

function ensureFontRegistered() {
  if (fontRegistered) return;
  Font.register({
    family: "NotoSansKR",
    fonts: [
      {
        src: "https://fonts.gstatic.com/s/notosanskr/v36/PbykFmXiEBPT4ITbgNA5Cgm20xz64px_1hVWr0wuPNGmlQNMEfD4.0.woff2",
        fontWeight: 400,
      },
      {
        src: "https://fonts.gstatic.com/s/notosanskr/v36/PbykFmXiEBPT4ITbgNA5Cgm20xz64px_1hVWr0wuPNGmlQNMEfD4.1.woff2",
        fontWeight: 700,
      },
    ],
  });
  fontRegistered = true;
}

/**
 * 분석 보고서 PDF를 생성하여 Buffer로 반환한다.
 * 반드시 서버(API Route / Server Action)에서만 호출할 것.
 */
export async function generateAnalysisPDF(
  data: PDFReportData,
): Promise<Buffer> {
  ensureFontRegistered();

  const doc = AnalysisReportDocument({ data });
  const stream = await ReactPDF.renderToBuffer(doc);
  return stream as unknown as Buffer;
}
