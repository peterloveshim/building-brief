import path from "path";
import { renderToBuffer, Font } from "@react-pdf/renderer";
import type { PDFReportData } from "@/types";
import { AnalysisReportDocument } from "@/components/pdf/AnalysisReportDocument";
import { generatePrintHTML } from "./print-template";
import { htmlToPDF } from "./puppeteer";

// ── 한글 폰트 등록 ─────────────────────────────────────────
// public/fonts/ 에 저장된 로컬 TTF 사용 (react-pdf는 woff2 미지원)
let fontRegistered = false;

function ensureFontRegistered() {
  if (fontRegistered) return;
  const fontDir = path.join(process.cwd(), "public", "fonts");
  Font.register({
    family: "NotoSansKR",
    fonts: [
      {
        src: path.join(fontDir, "NotoSansKR-Regular.ttf"),
        fontWeight: 400,
      },
      {
        src: path.join(fontDir, "NotoSansKR-Bold.ttf"),
        fontWeight: 700,
      },
    ],
  });
  fontRegistered = true;
}

/**
 * 분석 보고서 PDF를 생성하여 Buffer로 반환한다 (react-pdf 구현, 레거시).
 * 반드시 서버(API Route / Server Action)에서만 호출할 것.
 */
export async function generateAnalysisPDF(
  data: PDFReportData,
): Promise<Buffer> {
  ensureFontRegistered();

  const doc = AnalysisReportDocument({ data });
  const buffer = await renderToBuffer(doc);
  return buffer as unknown as Buffer;
}

/**
 * 분석 보고서 PDF를 Puppeteer(Chromium)로 생성하여 Buffer로 반환한다.
 * 차트·한글 폰트·디자인 시스템이 그대로 반영된 고품질 PDF.
 * 반드시 서버(API Route / Server Action)에서만 호출할 것.
 */
export async function generateAnalysisPDFPuppeteer(
  data: PDFReportData,
): Promise<Buffer> {
  const html = generatePrintHTML(data);
  return htmlToPDF(html);
}
