"use client";

import { Trash2 } from "lucide-react";
import { useAssumptionTemplateStore } from "./store";

export function TemplateList() {
  const { templates, deleteTemplate } = useAssumptionTemplateStore();

  if (templates.length === 0) {
    return (
      <div className="border border-(--color-border) bg-white p-8 text-center">
        <p className="text-sm text-(--color-muted)">
          저장된 템플릿이 없습니다.
        </p>
        <p className="mt-1 text-xs text-(--color-muted-light)">
          위저드 Step 5에서 가정값을 입력한 후 템플릿으로 저장하세요.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-(--color-border) border border-(--color-border) bg-white">
      {templates.map((template) => (
        <div key={template.id} className="flex items-start justify-between p-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-(--color-foreground)">
              {template.name}
            </p>
            <p className="mt-0.5 text-xs text-(--color-muted)">
              저장일:{" "}
              {new Date(template.createdAt).toLocaleDateString("ko-KR", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
              })}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {template.data.opexRatio !== undefined && (
                <span className="border border-(--color-border) px-2 py-0.5 text-[10px] text-(--color-muted)">
                  OPEX {(template.data.opexRatio * 100).toFixed(0)}%
                </span>
              )}
              {template.data.vacancyRate !== undefined && (
                <span className="border border-(--color-border) px-2 py-0.5 text-[10px] text-(--color-muted)">
                  공실 {(template.data.vacancyRate * 100).toFixed(0)}%
                </span>
              )}
              {template.data.discountRate !== undefined && (
                <span className="border border-(--color-border) px-2 py-0.5 text-[10px] text-(--color-muted)">
                  할인율 {(template.data.discountRate * 100).toFixed(1)}%
                </span>
              )}
              {template.data.ownerType && (
                <span className="border border-(--color-border) px-2 py-0.5 text-[10px] text-(--color-muted)">
                  {template.data.ownerType === "corporation" ? "법인" : "개인"}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => deleteTemplate(template.id)}
            className="ml-4 shrink-0 p-1.5 text-(--color-muted) hover:text-(--color-negative)"
            aria-label={`${template.name} 템플릿 삭제`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
