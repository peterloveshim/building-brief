"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

type PDFDownloadButtonProps = {
  propertyId: string;
};

export function PDFDownloadButton({ propertyId }: PDFDownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/pdf/generate?propertyId=${propertyId}`,
      );
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        alert((err as { error?: string }).error ?? "PDF 생성에 실패했습니다.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `building-brief-${propertyId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert("PDF 생성 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isLoading}
      className="flex items-center gap-1.5 border border-(--color-foreground) bg-(--color-foreground) px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-700 hover:border-neutral-700 transition-colors disabled:opacity-50"
      aria-label="분석 보고서 PDF 다운로드"
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      PDF 다운로드
    </button>
  );
}
