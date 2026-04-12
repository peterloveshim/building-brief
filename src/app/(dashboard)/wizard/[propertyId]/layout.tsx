// 위저드 전용 레이아웃
// Dashboard 공통 Header를 상속하되 위저드 진행 중엔 별도 스타일 없음
export default function WizardRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
