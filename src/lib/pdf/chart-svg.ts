import type { CashFlow } from "@/types";

function formatKrwShort(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(0)}억`;
  if (abs >= 10_000)
    return `${sign}${Math.floor(abs / 10_000).toLocaleString()}만`;
  return `${sign}${abs.toLocaleString()}`;
}

/**
 * NOI · 원리금 묶음 막대 차트 SVG 문자열 반환
 */
export function generateBarChartSVG(
  cashFlows: CashFlow[],
  overrideWidth?: number,
): string {
  const padL = 58;
  const padR = 16;
  const padT = 14;
  const padB = 38;
  const n = cashFlows.length;
  // 데이터 포인트 수에 따라 너비를 동적으로 확장 (그룹당 최소 32px 보장)
  const minW = 380;
  const perGroup = Math.max(32, Math.floor((minW - padL - padR) / n));
  const W = overrideWidth ?? Math.max(minW, padL + padR + n * perGroup);
  const H = 460;

  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const groupW = chartW / n;
  const barW = Math.min(Math.floor(groupW * 0.32), 20);
  const gap = 3;

  const maxVal = Math.max(
    ...cashFlows.map((f) =>
      Math.max(f.net_operating_income, f.debt_service, 1),
    ),
  );
  const baseY = padT + chartH;

  const toBarH = (v: number) => Math.max(0, (v / maxVal) * chartH);

  // 수평 그리드 4줄
  const gridLines = Array.from({ length: 4 }, (_, i) => {
    const ratio = (i + 1) / 4;
    const y = padT + chartH * (1 - ratio);
    const v = maxVal * ratio;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${(W - padR).toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E5E5E5" stroke-dasharray="3,3"/>
<text x="${(padL - 4).toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="9" fill="#9CA3AF">${formatKrwShort(v)}</text>`;
  }).join("\n");

  // X축 베이스라인
  const xAxis = `<line x1="${padL}" y1="${baseY}" x2="${(W - padR).toFixed(1)}" y2="${baseY}" stroke="#D4D4D4"/>`;

  // 막대 + 라벨
  const bars = cashFlows
    .map((cf, i) => {
      const cx = padL + i * groupW + groupW / 2;
      const nH = toBarH(cf.net_operating_income);
      const dH = toBarH(cf.debt_service);
      return `<rect x="${(cx - barW - gap / 2).toFixed(1)}" y="${(baseY - nH).toFixed(1)}" width="${barW}" height="${nH.toFixed(1)}" fill="#16A34A"/>
<rect x="${(cx + gap / 2).toFixed(1)}" y="${(baseY - dH).toFixed(1)}" width="${barW}" height="${dH.toFixed(1)}" fill="#0A0A0A"/>
<text x="${cx.toFixed(1)}" y="${(baseY + 13).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="#6B6B6B">${cf.year}년</text>`;
    })
    .join("\n");

  // 범례
  const legendY = H - 5;
  const legend = `<rect x="${padL}" y="${legendY - 8}" width="9" height="8" fill="#16A34A"/>
<text x="${padL + 12}" y="${legendY}" font-size="9" fill="#6B6B6B">NOI</text>
<rect x="${padL + 52}" y="${legendY - 8}" width="9" height="8" fill="#0A0A0A"/>
<text x="${padL + 65}" y="${legendY}" font-size="9" fill="#6B6B6B">원리금</text>`;

  return `<svg width="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',sans-serif">
${gridLines}
${xAxis}
${bars}
${legend}
</svg>`;
}

/**
 * 순현금흐름 라인 차트 SVG 문자열 반환
 */
export function generateLineChartSVG(
  cashFlows: CashFlow[],
  overrideWidth?: number,
): string {
  const padL = 62;
  const padR = 16;
  const padT = 14;
  const padB = 38;
  const n = cashFlows.length;
  // 데이터 포인트 수에 따라 너비를 동적으로 확장 (포인트당 최소 28px 보장)
  const minW = 380;
  const perPoint = Math.max(
    28,
    Math.floor((minW - padL - padR) / Math.max(n - 1, 1)),
  );
  const W = overrideWidth ?? Math.max(minW, padL + padR + (n - 1) * perPoint);
  const H = 460;

  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const values = cashFlows.map((f) => f.net_cash_flow);
  const maxVal = Math.max(...values, 0);
  const minVal = Math.min(...values, 0);
  const range = maxVal - minVal || 1;

  const toX = (i: number) =>
    padL + (n === 1 ? chartW / 2 : (i / (n - 1)) * chartW);
  const toY = (v: number) => padT + chartH - ((v - minVal) / range) * chartH;

  // 수평 그리드 4줄
  const steps = 4;
  const gridLines = Array.from({ length: steps + 1 }, (_, i) => {
    const v = minVal + (range * i) / steps;
    const y = toY(v);
    const isZero = Math.abs(v) < range * 0.06;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${(W - padR).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${isZero ? "#9CA3AF" : "#E5E5E5"}" stroke-dasharray="${isZero ? "5,3" : "3,3"}" stroke-width="${isZero ? "1.5" : "1"}"/>
<text x="${(padL - 4).toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="9" fill="#9CA3AF">${formatKrwShort(v)}</text>`;
  }).join("\n");

  // X축 베이스라인 + 라벨
  const baseY = toY(0);
  const xAxis = `<line x1="${padL}" y1="${(padT + chartH).toFixed(1)}" x2="${(W - padR).toFixed(1)}" y2="${(padT + chartH).toFixed(1)}" stroke="#D4D4D4"/>`;
  const xLabels = cashFlows
    .map(
      (cf, i) =>
        `<text x="${toX(i).toFixed(1)}" y="${(padT + chartH + 13).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="#6B6B6B">${cf.year}년</text>`,
    )
    .join("\n");

  // 채우기 영역 (옅은 파랑)
  const areaTopPts = cashFlows
    .map((cf, i) => `${toX(i).toFixed(1)},${toY(cf.net_cash_flow).toFixed(1)}`)
    .join(" ");
  const areaPath = `<polygon points="${areaTopPts} ${toX(n - 1).toFixed(1)},${baseY.toFixed(1)} ${toX(0).toFixed(1)},${baseY.toFixed(1)}" fill="#1A56DB" fill-opacity="0.08"/>`;

  // 라인
  const points = cashFlows
    .map((cf, i) => `${toX(i).toFixed(1)},${toY(cf.net_cash_flow).toFixed(1)}`)
    .join(" ");
  const linePath = `<polyline points="${points}" fill="none" stroke="#1A56DB" stroke-width="2"/>`;

  // 도트
  const dots = cashFlows
    .map(
      (cf, i) =>
        `<circle cx="${toX(i).toFixed(1)}" cy="${toY(cf.net_cash_flow).toFixed(1)}" r="3.5" fill="#1A56DB" stroke="white" stroke-width="1.5"/>`,
    )
    .join("\n");

  // 범례
  const legendY = H - 5;
  const legend = `<line x1="${padL}" y1="${legendY - 4}" x2="${padL + 18}" y2="${legendY - 4}" stroke="#1A56DB" stroke-width="2"/>
<circle cx="${padL + 9}" cy="${legendY - 4}" r="3" fill="#1A56DB" stroke="white" stroke-width="1"/>
<text x="${padL + 24}" y="${legendY}" font-size="9" fill="#6B6B6B">순현금흐름</text>`;

  return `<svg width="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',sans-serif">
${gridLines}
${xAxis}
${xLabels}
${areaPath}
${linePath}
${dots}
${legend}
</svg>`;
}
