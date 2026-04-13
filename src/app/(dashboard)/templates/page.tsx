import { TemplateList } from "@/components/wizard/TemplateList";

export default function TemplatesPage() {
  return (
    <div>
      {/* 페이지 헤더 */}
      <div className="p-4">
        <h1 className="text-xl font-bold text-(--color-foreground)">
          가정값 템플릿
        </h1>
        <p className="mt-1 text-sm text-(--color-muted)">
          자주 사용하는 계산 가정값을 템플릿으로 저장하고 새 분석에 재사용할 수
          있습니다. 템플릿은 이 브라우저에 저장됩니다.
        </p>
      </div>

      {/* 템플릿 목록 */}
      <TemplateList />

      {/* 사용 안내 */}
      <div className="border border-(--color-border) bg-(--color-surface) p-4">
        <p className="text-xs font-semibold text-(--color-foreground)">
          템플릿 사용 방법
        </p>
        <ul className="mt-2 space-y-1 text-xs text-(--color-muted)">
          <li>
            • 위저드 Step 5(계산 가정값) 화면에서 가정값 입력 후
            &quot;템플릿으로 저장&quot; 버튼을 누릅니다.
          </li>
          <li>
            • 새 분석 시 Step 5 화면 상단의 &quot;템플릿 불러오기&quot;
            드롭다운에서 선택하면 가정값이 자동 채워집니다.
          </li>
          <li>
            • 템플릿은 현재 브라우저의 localStorage에 저장되며, 다른 기기와
            공유되지 않습니다.
          </li>
        </ul>
      </div>
    </div>
  );
}
