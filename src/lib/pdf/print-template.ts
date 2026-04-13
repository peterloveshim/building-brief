import type { PDFReportData } from "@/types";
import { generateBarChartSVG, generateLineChartSVG } from "./chart-svg";

// ── 포매터 ──────────────────────────────────────────────────────
function krw(v: number): string {
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(1)}억원`;
  if (abs >= 10_000)
    return `${sign}${Math.round(abs / 10_000).toLocaleString()}만원`;
  return `${v.toLocaleString()}원`;
}

function pct(v: number): string {
  return `${(v * 100).toFixed(2)}%`;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function valColor(v: number): string {
  return v >= 0 ? "#16A34A" : "#DC2626";
}

/**
 * 수익률 분석 보고서 HTML 문자열을 생성한다.
 * Puppeteer 에서 page.setContent() 로 렌더링 후 PDF 출력.
 *
 * ★ 자연 페이지 흐름(natural page flow) 방식:
 *   - 페이지를 강제 분리하지 않고 내용 양에 따라 자동 페이지 분배
 *   - page-break-inside: avoid 로 섹션 중간 분리 방지
 *   - 빈 공간 없이 내용이 빽빽하게 배치됨
 */
export function generatePrintHTML(data: PDFReportData): string {
  const { property, leaseUnits, financing, saleAssumption, analysisOutput } =
    data;
  const { annual_cash_flows: flows, tax_details } = analysisOutput;

  const generatedAt = fmtDate(new Date());
  const totalMonthlyRent = leaseUnits
    .filter((u) => !u.is_vacant)
    .reduce((s, u) => s + u.monthly_rent, 0);

  // 30년(최대) 기준 W로 고정 → 연도 수에 관계없이 차트 높이 일정
  // 30년: barW = 58+16+30*32 = 1034
  const CHART_FIXED_W = 1034;
  const barSVG = generateBarChartSVG(flows, CHART_FIXED_W);
  const lineSVG = generateLineChartSVG(flows, CHART_FIXED_W);

  const repaymentLabel: Record<string, string> = {
    equal_principal: "원금균등",
    equal_payment: "원리금균등",
    bullet: "만기일시",
  };
  const salePriceLabel: Record<string, string> = {
    annual_growth_rate: "연간 상승률",
    exit_cap_rate: "출구 Cap Rate",
    manual: "직접 입력",
  };

  const irrDisplay =
    analysisOutput.irr < 0 ? "계산불가" : pct(analysisOutput.irr);

  // 현금흐름 테이블 행
  const flowRows = flows
    .map((f, i) => {
      const isLast = i === flows.length - 1;
      const bg = isLast ? "#F0FDF4" : i % 2 === 1 ? "#FAFAFA" : "#FFFFFF";
      const fw = isLast ? "700" : "400";
      return `<tr style="background:${bg};font-weight:${fw}">
      <td style="text-align:left">${isLast && flows.length > 5 ? `${f.year}Y★` : `${f.year}년`}</td>
      <td>${krw(f.gross_rental_income)}</td>
      <td style="color:#DC2626">${f.vacancy_loss > 0 ? `-${krw(f.vacancy_loss)}` : "-"}</td>
      <td style="color:#DC2626">-${krw(f.operating_expenses)}</td>
      <td style="color:#16A34A;font-weight:700">${krw(f.net_operating_income)}</td>
      <td>${krw(f.debt_service)}</td>
      <td style="color:${valColor(f.net_cash_flow)};font-weight:700">${krw(f.net_cash_flow)}</td>
    </tr>`;
    })
    .join("\n");

  // 임대 호실 행
  const leaseRows = leaseUnits
    .map(
      (u, i) =>
        `<tr style="background:${i % 2 === 1 ? "#FAFAFA" : "#FFFFFF"}">
    <td style="text-align:left">${u.floor}F</td>
    <td style="text-align:left">${u.unit_number}</td>
    <td>${u.area.toFixed(1)}</td>
    <td>${u.is_vacant ? "-" : krw(u.monthly_rent)}</td>
    <td>${u.deposit ? krw(u.deposit) : "-"}</td>
    <td>${u.is_vacant ? '<span style="background:#FEF2F2;color:#DC2626;font-size:8px;font-weight:700;padding:1px 5px">공실</span>' : '<span style="color:#16A34A;font-size:8px;font-weight:700">임대중</span>'}</td>
  </tr>`,
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  /* ─── @page: A4 여백 ─── */
  @page {
    size: A4;
    margin: 16mm 16mm 14mm;
  }

  /* ─── 리셋 & 기본 ─── */
  *{margin:0;padding:0;box-sizing:border-box}
  body{
    font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',sans-serif;
    font-size:11px;color:#0A0A0A;background:#FFFFFF;
    -webkit-font-smoothing:antialiased;
  }

  /* ─── 최상단 헤더 (1회만 출력) ─── */
  .doc-header{
    display:flex;justify-content:space-between;align-items:flex-start;
    padding-bottom:8px;border-bottom:2px solid #0A0A0A;margin-bottom:14px;
  }
  .header-user-name{font-size:11px;font-weight:700}
  .header-user-contact{font-size:9px;color:#6B6B6B;margin-top:1px}
  .brand-name{font-size:14px;font-weight:700;color:#1A56DB;letter-spacing:-0.3px;text-align:right}
  .generated-at{font-size:8px;color:#9CA3AF;text-align:right;margin-top:2px}

  /* ─── 페이지 타이틀 ─── */
  .page-title{font-size:22px;font-weight:700;letter-spacing:-0.6px;line-height:1.2;margin-bottom:3px}
  .page-subtitle{font-size:11px;color:#6B6B6B;margin-bottom:14px}

  /* ─── 섹션 공통 ─── */
  .section{
    margin-bottom:24px;
    page-break-inside:avoid; /* 작은 섹션: 중간 분리 방지 */
  }
  /* 현금흐름 테이블처럼 행이 많은 섹션 → 페이지에 걸쳐 분리 허용 */
  .section-flow{
    margin-bottom:24px;
    page-break-inside:auto;
  }
  .section-title{
    font-size:12px;font-weight:700;color:#000000;
    text-transform:uppercase;letter-spacing:1px;
    border-bottom:1px solid #E5E5E5;padding-bottom:4px;margin-bottom:8px;
    page-break-after:avoid; /* 타이틀 직후 분리 방지 */
  }

  /* ─── KPI 그리드 ─── */
  .kpi-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
  .kpi-card{border:1px solid #E5E5E5;padding:8px 7px;background:#FFFFFF}
  .kpi-label{font-size:7px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px}
  .kpi-value{font-size:16px;font-weight:700;color:#1A56DB;font-variant-numeric:tabular-nums;letter-spacing:-0.4px;line-height:1.2;word-break:break-all}

  /* ─── 정보 그리드 ─── */
  .info-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
  .info-cell{background:#F5F5F5;padding:7px 8px}
  .info-label{font-size:7px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.3px;margin-bottom:2px}
  .info-value{font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-0.2px}

  /* ─── 차트 영역 ─── */
  .charts-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .chart-label{font-size:8px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px}
  .chart-wrap{overflow:hidden;width:100%;display:block}
  .chart-wrap svg{display:block;width:100%;height:auto;max-width:100%}

  /* ─── 테이블 ─── */
  table{width:100%;border-collapse:collapse;font-size:10px}
  thead tr{background:#F5F5F5}
  th{
    padding:5px 6px;font-size:7px;font-weight:700;color:#6B6B6B;
    text-transform:uppercase;letter-spacing:0.3px;
    border-bottom:2px solid #E5E5E5;text-align:right;
    white-space:nowrap;
  }
  th.left{text-align:left}
  td{padding:4px 6px;border-bottom:1px solid #EBEBEB;font-variant-numeric:tabular-nums;text-align:right}
  td.left{text-align:left}
  tr:last-child td{border-bottom:none}

  /* ─── 세금 그리드 ─── */
  .tax-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:8px}
  .tax-card{border:1px solid #E5E5E5;padding:8px 9px}
  .tax-label{font-size:7px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:0.3px;margin-bottom:3px}
  .tax-value{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-0.3px}
  .tax-total{border:2px solid #0A0A0A;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;background:#F5F5F5}
  .tax-total-label{font-size:9px;font-weight:700;color:#6B6B6B;text-transform:uppercase;letter-spacing:0.5px}
  .tax-total-value{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-0.5px}

  /* ─── 2컬럼 ─── */
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .detail-table{width:100%;border-collapse:collapse;font-size:10px}
  .detail-table td{padding:4px 5px;border-bottom:1px solid #F0F0F0}
  .detail-table td:first-child{color:#6B6B6B;font-size:9px}
  .detail-table td:last-child{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}

  /* ─── 구분선 (시각적 섹션 구분, 강제 페이지 분리 없음) ─── */
  .page-divider{
    border:none;border-top:2px solid #E5E5E5;
    margin:16px 0;
  }

  /* ─── 면책 문구 ─── */
  .disclaimer{
    padding-top:10px;border-top:1px solid #E5E5E5;
    font-size:7.5px;color:#9CA3AF;line-height:1.6;
    margin-top:12px;
  }

  /* ─── 인쇄 미디어 추가 설정 ─── */
  @media print{
    body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .section{page-break-inside:avoid}
    .charts-grid{page-break-inside:avoid}
    table{page-break-inside:auto}
    tr{page-break-inside:avoid}
  }
</style>
</head>
<body>

<!-- ══ 최상단 헤더 (전체 문서 1회) ══ -->
<div class="doc-header">
  <div>
    ${
      data.userProfile
        ? `<div class="header-user-name">${data.userProfile.name}</div>
       <div class="header-user-contact">${data.userProfile.contact}</div>`
        : ""
    }
  </div>
  <div>
    <div class="brand-name">BuildingBrief</div>
    <div class="generated-at">생성일: ${generatedAt}</div>
  </div>
</div>

<!-- ══ 페이지 타이틀 ══ -->
<div class="page-title">수익률 분석 보고서</div>
<div class="page-subtitle">${property.address ?? ""}</div>

<!-- ══ SECTION 1: 핵심 지표 ══ -->
<div class="section">
  <div class="section-title">핵심 지표</div>
  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-label">Cap Rate</div>
      <div class="kpi-value">${pct(analysisOutput.cap_rate)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">IRR</div>
      <div class="kpi-value">${irrDisplay}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Cash-on-Cash</div>
      <div class="kpi-value">${pct(analysisOutput.cash_on_cash_return)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">월 순현금흐름</div>
      <div class="kpi-value" style="color:${valColor(analysisOutput.monthly_cash_flow)}">${krw(analysisOutput.monthly_cash_flow)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">NPV</div>
      <div class="kpi-value" style="color:${valColor(analysisOutput.npv)}">${krw(analysisOutput.npv)}</div>
    </div>
  </div>
</div>

<!-- ══ SECTION 2: 매물 기본 정보 ══ -->
<div class="section">
  <div class="section-title">매물 기본 정보</div>
  <div class="info-grid">
    <div class="info-cell">
      <div class="info-label">매수가</div>
      <div class="info-value">${krw(property.purchase_price)}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">토지면적</div>
      <div class="info-value">${property.land_area?.toFixed(1) ?? "-"}㎡</div>
    </div>
    <div class="info-cell">
      <div class="info-label">연면적</div>
      <div class="info-value">${property.building_area?.toFixed(1) ?? "-"}㎡</div>
    </div>
    <div class="info-cell">
      <div class="info-label">층수</div>
      <div class="info-value">${property.floors ? `지상 ${property.floors}층` : "-"}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">임대 호실</div>
      <div class="info-value">${leaseUnits.length}호실</div>
    </div>
    <div class="info-cell">
      <div class="info-label">월 임대 합계</div>
      <div class="info-value">${krw(totalMonthlyRent)}</div>
    </div>
    ${
      financing
        ? `
    <div class="info-cell">
      <div class="info-label">자기자본</div>
      <div class="info-value">${krw(financing.equity)}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">대출금</div>
      <div class="info-value">${krw(financing.loan_amount)}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">대출금리</div>
      <div class="info-value">${pct(financing.interest_rate)}</div>
    </div>`
        : ""
    }
    <div class="info-cell">
      <div class="info-label">보유 기간</div>
      <div class="info-value">${saleAssumption.holding_period_years}년</div>
    </div>
  </div>
</div>

<!-- ══ SECTION 3: 현금흐름 차트 ══ -->
<div class="section">
  <div class="section-title">연도별 현금흐름 차트</div>
  <div class="charts-grid">
    <div>
      <div class="chart-label">NOI · 원리금 (연도별)</div>
      <div class="chart-wrap">${barSVG}</div>
    </div>
    <div>
      <div class="chart-label">순현금흐름 추세</div>
      <div class="chart-wrap">${lineSVG}</div>
    </div>
  </div>
</div>

<!-- ══ 페이지 2 시작 (차트 이후 새 페이지) ══ -->
<hr class="page-divider">

<!-- ══ SECTION 4: 연도별 현금흐름표 (행이 많아 페이지 분리 허용) ══ -->
<div class="section-flow">
  <div class="section-title">연도별 현금흐름표 (전체)</div>
  <table>
    <thead>
      <tr>
        <th class="left">연도</th>
        <th>총 임대수입</th>
        <th>공실 손실</th>
        <th>운영 비용</th>
        <th>NOI</th>
        <th>원리금 상환</th>
        <th>순현금흐름</th>
      </tr>
    </thead>
    <tbody>
      ${flowRows}
    </tbody>
  </table>
  ${
    flows.length > 5
      ? `<p style="font-size:7px;color:#9CA3AF;margin-top:4px">★ 최종 행은 매각 연도 (보유기간 ${saleAssumption.holding_period_years}년차)</p>`
      : ""
  }
</div>

<!-- ══ SECTION 5: 임대 현황 ══ -->
<div class="section">
  <div class="section-title">임대 현황</div>
  <table>
    <thead>
      <tr>
        <th class="left">층</th>
        <th class="left">호수</th>
        <th>면적(㎡)</th>
        <th>월 임대료</th>
        <th>보증금</th>
        <th class="left">상태</th>
      </tr>
    </thead>
    <tbody>
      ${leaseRows}
    </tbody>
  </table>
</div>

<!-- ══ SECTION 6: 세금 내역 ══ -->
<div class="section">
  <div class="section-title">세금 내역</div>
  <div class="tax-grid">
    <div class="tax-card">
      <div class="tax-label">취득세 (취득 시)</div>
      <div class="tax-value">${krw(tax_details.acquisition_tax)}</div>
    </div>
    <div class="tax-card">
      <div class="tax-label">매입 중개수수료</div>
      <div class="tax-value">${krw(tax_details.brokerage_fee)}</div>
    </div>
    <div class="tax-card">
      <div class="tax-label">재산세 (연간)</div>
      <div class="tax-value">${krw(tax_details.property_tax)}</div>
    </div>
    <div class="tax-card">
      <div class="tax-label">임대소득세 (연간)</div>
      <div class="tax-value">${krw(tax_details.rental_income_tax)}</div>
    </div>
    <div class="tax-card">
      <div class="tax-label">양도소득세 (매각 시)</div>
      <div class="tax-value">${krw(tax_details.transfer_tax)}</div>
    </div>
  </div>
  <div class="tax-total">
    <div class="tax-total-label">총 세금 부담 합계</div>
    <div class="tax-total-value">${krw(tax_details.total_tax)}</div>
  </div>
</div>

<!-- ══ SECTION 7: 금융 조건 + 매각 가정 ══ -->
<div class="section two-col">
  ${
    financing
      ? `
  <div>
    <div class="section-title">금융 조건</div>
    <table class="detail-table">
      <tr><td>자기자본</td><td>${krw(financing.equity)}</td></tr>
      <tr><td>대출금</td><td>${krw(financing.loan_amount)}</td></tr>
      <tr><td>대출금리</td><td>${pct(financing.interest_rate)}</td></tr>
      <tr><td>대출 기간</td><td>${financing.loan_term_months}개월</td></tr>
      ${financing.grace_period_months > 0 ? `<tr><td>거치 기간</td><td>${financing.grace_period_months}개월</td></tr>` : ""}
      <tr><td>상환 방식</td><td>${repaymentLabel[financing.repayment_method] ?? financing.repayment_method}</td></tr>
    </table>
  </div>`
      : ""
  }
  <div>
    <div class="section-title">매각 가정</div>
    <table class="detail-table">
      <tr><td>보유 기간</td><td>${saleAssumption.holding_period_years}년</td></tr>
      <tr><td>매각가 산정</td><td>${salePriceLabel[saleAssumption.sale_price_method] ?? saleAssumption.sale_price_method}</td></tr>
      ${saleAssumption.sale_price_method === "annual_growth_rate" && saleAssumption.annual_growth_rate ? `<tr><td>연간 상승률</td><td>${pct(saleAssumption.annual_growth_rate)}</td></tr>` : ""}
      ${saleAssumption.sale_price_method === "exit_cap_rate" && saleAssumption.exit_cap_rate ? `<tr><td>출구 Cap Rate</td><td>${pct(saleAssumption.exit_cap_rate)}</td></tr>` : ""}
      ${saleAssumption.sale_price_method === "manual" && saleAssumption.manual_sale_price ? `<tr><td>매각 예정가</td><td>${krw(saleAssumption.manual_sale_price)}</td></tr>` : ""}
    </table>
  </div>
</div>

<!-- ══ 면책 문구 ══ -->
<div class="disclaimer">
  본 보고서는 BuildingBrief를 통해 자동 생성된 수익률 분석 자료입니다.
  제공된 수치는 입력 데이터 기반 추정치이며, 실제 세율·시장 상황에 따라 달라질 수 있습니다.
  투자 결정 시 반드시 공인 전문가의 검토를 받으시기 바랍니다.
</div>

</body>
</html>`;
}
