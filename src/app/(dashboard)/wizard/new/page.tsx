import { redirect } from "next/navigation";

// 새 분석 진입점 — 소유자 유형 선택(step0)부터 시작
export default function NewWizardPage() {
  redirect("/wizard/new/step0");
}
