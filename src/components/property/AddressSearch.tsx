"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

type AddressResult = {
  roadAddress: string;
  jibunAddress: string;
};

type AddressSearchProps = {
  onSelect: (address: string) => void;
  placeholder?: string;
  className?: string;
  /** 재진입 시 표시할 초기 주소값 */
  initialValue?: string;
};

export function AddressSearch({
  onSelect,
  placeholder = "주소를 입력하세요",
  className,
  initialValue,
}: AddressSearchProps) {
  const [query, setQuery] = useState(initialValue ?? "");
  const [results, setResults] = useState<AddressResult[]>([]);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [isOpen, setIsOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setStatus("idle");
      setIsOpen(false);
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch(
        `/api/address/search?query=${encodeURIComponent(q)}`,
      );
      if (!res.ok) throw new Error("검색 실패");
      const data = await res.json();
      const items: AddressResult[] = data.data ?? [];
      setResults(items);
      setStatus("success");
      setIsOpen(true);
    } catch {
      setStatus("error");
      setResults([]);
      setIsOpen(true);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      search(query);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (address: string) => {
    setQuery(address);
    setIsOpen(false);
    onSelect(address);
  };

  return (
    <div ref={containerRef} className={`relative ${className ?? ""}`}>
      <div className="relative">
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="rounded-none border border-(--color-border) bg-white px-3 py-2 text-sm focus:border-(--color-accent) focus:outline-none"
          aria-label="주소 검색"
          aria-expanded={isOpen}
          aria-autocomplete="list"
        />
        {status === "loading" && (
          <div className="absolute inset-y-0 right-2 flex items-center">
            <Loader2
              className="h-4 w-4 animate-spin text-(--color-muted)"
              aria-label="검색 중"
            />
          </div>
        )}
      </div>

      {/* 에러 메시지 */}
      {status === "error" && query.trim() && (
        <p className="mt-1 text-xs text-(--color-negative)">
          주소 검색에 실패했습니다. 다시 시도해 주세요.
        </p>
      )}

      {/* 드롭다운 */}
      {isOpen && status !== "error" && (
        <ul
          className="absolute z-50 mt-0.5 w-full border border-(--color-border) bg-white"
          role="listbox"
          aria-label="주소 검색 결과"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-(--color-muted)">
              검색 결과가 없습니다
            </li>
          ) : (
            results.map((item, i) => (
              <li
                key={i}
                role="option"
                aria-selected={false}
                className="cursor-pointer border-b border-(--color-border) px-3 py-2 last:border-b-0 hover:bg-(--color-surface)"
                onClick={() =>
                  handleSelect(item.roadAddress || item.jibunAddress)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter")
                    handleSelect(item.roadAddress || item.jibunAddress);
                }}
                tabIndex={0}
              >
                <p className="text-sm text-(--color-foreground)">
                  {item.roadAddress}
                </p>
                {item.jibunAddress && (
                  <p className="text-xs text-(--color-muted)">
                    {item.jibunAddress}
                  </p>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
