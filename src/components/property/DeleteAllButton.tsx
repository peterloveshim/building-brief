"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteAllProperties } from "./actions";

export function DeleteAllButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    if (
      !confirm("매물 전체를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.")
    )
      return;

    startTransition(async () => {
      const result = await deleteAllProperties();
      if ("error" in result) {
        alert(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="border border-(--color-negative) px-5 py-2 text-sm font-medium text-(--color-negative) hover:bg-(--color-negative-bg) disabled:opacity-50"
    >
      {isPending ? "삭제 중..." : "전체 삭제"}
    </button>
  );
}
