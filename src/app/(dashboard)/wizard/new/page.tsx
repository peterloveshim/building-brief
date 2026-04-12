import { redirect } from "next/navigation";

// 새 분석 진입점 — 빈 매물을 미리 생성하지 않고 step1으로 바로 이동
export default function NewWizardPage() {
  redirect("/wizard/new/step1");
}
