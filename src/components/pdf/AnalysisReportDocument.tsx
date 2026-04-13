import { Document } from "@react-pdf/renderer";
import type { PDFReportData } from "@/types";
import { SummaryPage } from "./SummaryPage";
import { DetailPages } from "./DetailPages";

type AnalysisReportDocumentProps = {
  data: PDFReportData;
};

export function AnalysisReportDocument({ data }: AnalysisReportDocumentProps) {
  return (
    <Document
      title="BuildingBrief 수익률 분석 보고서"
      author="BuildingBrief"
      subject={data.property.address ?? "꼬마빌딩 수익률 분석"}
      creator="BuildingBrief"
    >
      <SummaryPage data={data} />
      <DetailPages data={data} />
    </Document>
  );
}
