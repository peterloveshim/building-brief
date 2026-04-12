"use client";

import { useState } from "react";
import { useAssumptionTemplateStore } from "./store";
import type { Step5FormValues } from "./types";

type AssumptionTemplateSelectorProps = {
  onApply: (data: Step5FormValues) => void;
};

export function AssumptionTemplateSelector({
  onApply,
}: AssumptionTemplateSelectorProps) {
  const { templates, deleteTemplate, applyTemplate } =
    useAssumptionTemplateStore();
  const [isOpen, setIsOpen] = useState(false);

  if (templates.length === 0) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-(--color-muted)">저장된 템플릿 없음</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 border border-(--color-border) bg-white px-3 py-1.5 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface)"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        내 템플릿 불러오기
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          className="absolute left-0 top-full z-10 mt-1 min-w-48 border border-(--color-border) bg-white shadow-none"
          role="listbox"
          aria-label="가정값 템플릿 목록"
        >
          {templates.map((template) => (
            <div
              key={template.id}
              className="flex items-center justify-between border-b border-(--color-border) px-3 py-2 last:border-b-0 hover:bg-(--color-surface)"
            >
              <button
                type="button"
                role="option"
                aria-selected={false}
                className="flex-1 text-left text-sm text-(--color-foreground)"
                onClick={() => {
                  const data = applyTemplate(template.id);
                  if (data) {
                    onApply(data);
                    setIsOpen(false);
                  }
                }}
              >
                {template.name}
                <span className="ml-2 text-[10px] text-(--color-muted)">
                  {new Date(template.createdAt).toLocaleDateString("ko-KR")}
                </span>
              </button>
              <button
                type="button"
                onClick={() => deleteTemplate(template.id)}
                className="ml-2 text-(--color-muted) hover:text-(--color-negative)"
                aria-label={`${template.name} 템플릿 삭제`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3.5 w-3.5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
