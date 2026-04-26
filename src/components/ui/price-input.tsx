"use client";

import { useRef } from "react";

type PriceInputProps = {
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  id?: string;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
  /** true이면 만원 단위로 표시하고, onChange는 원 단위(×10,000)로 emit */
  manwon?: boolean;
};

/**
 * 숫자 입력 시 콤마가 자동으로 표시되는 원화 금액 입력 컴포넌트.
 * - 내부적으로 type="text" + inputMode="numeric" 사용
 * - onChange는 항상 number를 반환하므로 Zod z.number() 스키마와 호환됨
 * - 콤마 삽입 후 커서 위치를 유지하여 자연스러운 편집 경험 제공
 */
export function PriceInput({
  value,
  onChange,
  onBlur,
  manwon,
  ...rest
}: PriceInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    // 커서 이전의 숫자 개수 추적 (콤마 재배치 후 커서 복원에 사용)
    const cursorPos = el.selectionStart ?? el.value.length;
    const digitsBeforeCursor = el.value
      .slice(0, cursorPos)
      .replace(/[^0-9]/g, "").length;

    const raw = el.value.replace(/[^0-9]/g, "");
    const num = raw ? parseInt(raw, 10) : 0;
    // manwon=true이면 사용자가 입력한 만원 값을 원으로 변환해 emit
    onChange(manwon ? num * 10_000 : num);

    // React 리렌더링 후 커서 위치 복원
    requestAnimationFrame(() => {
      if (!inputRef.current) return;
      const formatted = num > 0 ? num.toLocaleString("ko-KR") : "";
      let digitsSeen = 0;
      let newPos = formatted.length;
      for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i])) {
          digitsSeen++;
          if (digitsSeen === digitsBeforeCursor) {
            newPos = i + 1;
            break;
          }
        }
      }
      inputRef.current.setSelectionRange(newPos, newPos);
    });
  };

  // manwon=true이면 원→만원으로 변환해 표시
  const displayNum = manwon ? Math.round(value / 10_000) : value;
  const displayValue = displayNum > 0 ? displayNum.toLocaleString("ko-KR") : "";

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={handleChange}
      onBlur={onBlur}
      {...rest}
    />
  );
}
