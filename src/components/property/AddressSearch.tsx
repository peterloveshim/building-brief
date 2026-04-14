"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Loader2, X, Clock } from "lucide-react";

const RECENT_KEY = "building_brief_recent_addresses";
const MAX_RECENT = 5;

function loadRecentAddresses(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveRecentAddress(address: string): string[] {
  const current = loadRecentAddresses();
  const filtered = current.filter((a) => a !== address);
  const updated = [address, ...filtered].slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  return updated;
}

function removeRecentAddress(address: string): string[] {
  const current = loadRecentAddresses();
  const updated = current.filter((a) => a !== address);
  localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  return updated;
}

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
  const [recentAddresses, setRecentAddresses] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 최근 검색 주소 초기 로드
  useEffect(() => {
    setRecentAddresses(loadRecentAddresses());
  }, []);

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

  // 외부 클릭 시 드롭다운/최근검색 닫기
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (address: string) => {
    setQuery(address);
    setIsOpen(false);
    setIsFocused(false);
    const updated = saveRecentAddress(address);
    setRecentAddresses(updated);
    onSelect(address);
  };

  const handleRemoveRecent = (
    e: React.MouseEvent<HTMLButtonElement>,
    address: string,
  ) => {
    e.stopPropagation();
    const updated = removeRecentAddress(address);
    setRecentAddresses(updated);
  };

  // 최근 검색 목록 표시 조건: 포커스 O + 쿼리 없음 + 검색결과 없음 + 최근 주소 있음
  const showRecent =
    isFocused && !query.trim() && !isOpen && recentAddresses.length > 0;

  return (
    <div ref={containerRef} className={`relative ${className ?? ""}`}>
      <div className="relative">
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            if (results.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          className="rounded-none border border-(--color-border) bg-white px-3 py-2 text-sm focus:border-(--color-accent) focus:outline-none"
          aria-label="주소 검색"
          aria-expanded={isOpen || showRecent}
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

      {/* 최근 검색 주소 목록 */}
      {showRecent && (
        <ul
          className="absolute z-50 mt-0.5 w-full border border-(--color-border) bg-white"
          role="listbox"
          aria-label="최근 검색 주소"
        >
          <li className="flex items-center gap-1.5 border-b border-(--color-border) px-3 py-1.5">
            <Clock
              className="h-3 w-3 text-(--color-muted)"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-(--color-muted)">
              최근 검색
            </span>
          </li>
          {recentAddresses.map((address, i) => (
            <li
              key={i}
              role="option"
              aria-selected={false}
              className="flex cursor-pointer items-center justify-between border-b border-(--color-border) px-3 py-2 last:border-b-0 hover:bg-(--color-surface)"
              onClick={() => handleSelect(address)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSelect(address);
              }}
              tabIndex={0}
            >
              <span className="flex-1 truncate text-sm text-(--color-foreground)">
                {address}
              </span>
              <button
                type="button"
                onClick={(e) => handleRemoveRecent(e, address)}
                className="ml-2 shrink-0 p-0.5 text-(--color-muted) hover:text-(--color-foreground)"
                aria-label={`${address} 검색 기록 삭제`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 검색 결과 드롭다운 */}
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
