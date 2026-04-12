"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { PropertyWithAnalysis } from "./actions";
import { toggleFavorite, deleteProperty } from "./actions";

function formatKrw(value: number): string {
  if (value >= 100_000_000) return `${(value / 100_000_000).toFixed(0)}억`;
  if (value >= 10_000)
    return `${Math.floor(value / 10_000).toLocaleString()}만`;
  return value.toLocaleString();
}

function pct(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

type PropertyCardProps = {
  property: PropertyWithAnalysis;
};

export function PropertyCard({ property }: PropertyCardProps) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(property.is_favorite);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 외부 클릭 시 메뉴 닫기
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    // 낙관적 업데이트
    setIsFavorite((v) => !v);
    const result = await toggleFavorite(property.id);
    if ("error" in result) {
      // 실패 시 롤백
      setIsFavorite((v) => !v);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    const result = await deleteProperty(property.id);
    if ("error" in result) {
      alert(result.error);
      setIsDeleting(false);
      return;
    }
    router.refresh();
  };

  return (
    <>
      <div className="group relative border border-(--color-border) bg-white transition-colors hover:border-(--color-foreground) hover:bg-(--color-surface)">
        <Link href={`/properties/${property.id}/result`} className="block p-5">
          {/* 헤더 */}
          <div className="mb-3 flex items-start justify-between gap-4">
            <div className="min-w-0 py-1">
              <p className="truncate text-sm font-semibold text-(--color-foreground)">
                {property.address || "주소 미입력"}
              </p>
              <p className="mt-0.5 text-xs text-(--color-muted)">
                {property.created_at
                  ? new Date(property.created_at).toLocaleDateString("ko-KR")
                  : ""}
              </p>
            </div>
            {/* 우측 버튼 그룹 */}
            <div className="flex shrink-0 items-center gap-1">
              {/* 즐겨찾기 버튼 */}
              <button
                type="button"
                onClick={handleToggleFavorite}
                className="text-(--color-muted-light) hover:text-yellow-400"
                aria-label={isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
              >
                {isFavorite ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-yellow-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                    />
                  </svg>
                )}
              </button>

              {/* 케밥 메뉴 */}
              <div ref={menuRef} className="relative pt-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen((v) => !v);
                  }}
                  className="text-(--color-muted-light) hover:text-(--color-foreground)"
                  aria-label="더보기 메뉴"
                  aria-haspopup="true"
                  aria-expanded={menuOpen}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                  </svg>
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 top-full z-20 mt-1 w-28 border border-(--color-border) bg-white"
                    role="menu"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                        setShowDeleteDialog(true);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-(--color-negative) hover:bg-(--color-negative-bg)"
                    >
                      삭제
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 매수가 */}
          <p className="mb-3 text-xl font-bold tabular-nums text-(--color-foreground)">
            {property.purchase_price > 0
              ? `${formatKrw(property.purchase_price)}원`
              : "매수가 미입력"}
          </p>

          {/* 분석 지표 */}
          {property.analysis ? (
            <div className="grid grid-cols-3 gap-3 border-t border-(--color-border) pt-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
                  Cap Rate
                </p>
                <p className="text-sm font-semibold tabular-nums text-(--color-foreground)">
                  {pct(property.analysis.cap_rate)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
                  IRR
                </p>
                <p
                  className={`text-sm font-semibold tabular-nums ${property.analysis.irr >= 0 ? "text-(--color-foreground)" : "text-(--color-negative)"}`}
                >
                  {property.analysis.irr < 0 ? "—" : pct(property.analysis.irr)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
                  CoC
                </p>
                <p
                  className={`text-sm font-semibold tabular-nums ${property.analysis.cash_on_cash_return >= 0 ? "text-(--color-positive)" : "text-(--color-negative)"}`}
                >
                  {pct(property.analysis.cash_on_cash_return)}
                </p>
              </div>
            </div>
          ) : (
            <div className="border-t border-(--color-border) pt-3">
              <p className="text-xs text-(--color-muted-light)">분석 미실행</p>
            </div>
          )}

          {/* 태그 */}
          {property.tags && property.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {property.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-(--color-border) px-1.5 py-0.5 text-[10px] text-(--color-muted)"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </Link>
      </div>

      {/* 삭제 확인 다이얼로그 */}
      {showDeleteDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <div className="border border-(--color-border) bg-white p-6 shadow-none w-80">
            <h3
              id="delete-dialog-title"
              className="mb-2 text-base font-semibold text-(--color-foreground)"
            >
              매물 삭제
            </h3>
            <p className="mb-6 text-sm text-(--color-muted)">
              이 매물과 모든 분석 결과가 삭제됩니다. 삭제 후 복구할 수 없습니다.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowDeleteDialog(false)}
                className="border border-(--color-border) bg-white px-4 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface)"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-(--color-negative) px-4 py-2 text-sm font-medium text-white hover:bg-(--color-negative)/90 disabled:opacity-40"
              >
                {isDeleting ? "삭제 중..." : "삭제"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
