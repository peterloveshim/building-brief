import { Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { PDFReportData } from "@/types";
import { BrandingHeader } from "./BrandingHeader";

const styles = StyleSheet.create({
  page: {
    fontFamily: "NotoSansKR",
    padding: 36,
    fontSize: 9,
    color: "#000000",
    backgroundColor: "#FFFFFF",
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    color: "#000000",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    borderBottom: "1px solid #000000",
    paddingBottom: 4,
    marginBottom: 8,
    fontFamily: "NotoSansKR",
  },
  section: {
    marginBottom: 16,
  },
  table: {
    border: "1px solid #000000",
    marginBottom: 8,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#E8E8E8",
    borderBottom: "1px solid #000000",
    padding: "5 6",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000000",
    padding: "5 6",
  },
  tableRowLast: {
    flexDirection: "row",
    padding: "5 6",
  },
  tableHeaderCell: {
    fontSize: 8,
    fontWeight: 700,
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
  tableCell: {
    fontSize: 8,
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
  tableCellRight: {
    fontSize: 8,
    textAlign: "right",
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
  // 세금 레이아웃
  taxGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  taxCard: {
    width: "30%",
    border: "1px solid #000000",
    padding: 9,
  },
  taxLabel: {
    fontSize: 7,
    color: "#000000",
    marginBottom: 4,
    fontFamily: "NotoSansKR",
    fontWeight: 700,
  },
  taxValue: {
    fontSize: 11,
    fontWeight: 700,
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
  taxTotal: {
    border: "2px solid #000000",
    padding: 9,
    marginTop: 6,
  },
  taxTotalLabel: {
    fontSize: 8,
    color: "#000000",
    marginBottom: 3,
    fontFamily: "NotoSansKR",
    fontWeight: 700,
  },
  taxTotalValue: {
    fontSize: 14,
    fontWeight: 700,
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
});

function krw(v: number): string {
  if (Math.abs(v) >= 1_0000_0000) return `${(v / 1_0000_0000).toFixed(1)}억원`;
  if (Math.abs(v) >= 10000) return `${(v / 10000).toFixed(0)}만원`;
  return `${v.toLocaleString()}원`;
}

function pct(v: number): string {
  return `${(v * 100).toFixed(2)}%`;
}

function fmtDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function DetailPages({ data }: { data: PDFReportData }) {
  const { leaseUnits, financing, saleAssumption, analysisOutput } = data;

  const generatedAt = fmtDate(new Date().toISOString());
  const { tax_details, annual_cash_flows } = analysisOutput;

  const repaymentLabel = {
    equal_principal: "원금균등",
    equal_payment: "원리금균등",
    bullet: "만기일시",
  } as const;

  const salePriceLabel = {
    annual_growth_rate: "연간상승률",
    exit_cap_rate: "출구 Cap Rate",
    manual: "직접 입력",
  } as const;

  return (
    <>
      {/* 페이지 2: 임대 현황 + 금융 조건 */}
      <Page size="A4" style={styles.page}>
        <BrandingHeader
          userProfile={data.userProfile}
          generatedAt={generatedAt}
        />

        {/* 임대 호실 목록 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>임대 현황</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { width: "10%" }]}>층</Text>
              <Text style={[styles.tableHeaderCell, { width: "15%" }]}>
                호수
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "20%" }]}>
                면적(㎡)
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "25%" }]}>
                월 임대료
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "20%" }]}>
                보증금
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "10%" }]}>
                공실
              </Text>
            </View>
            {leaseUnits.map((unit, i) => {
              const isLast = i === leaseUnits.length - 1;
              return (
                <View
                  key={unit.id}
                  style={isLast ? styles.tableRowLast : styles.tableRow}
                >
                  <Text style={[styles.tableCell, { width: "10%" }]}>
                    {unit.floor}F
                  </Text>
                  <Text style={[styles.tableCell, { width: "15%" }]}>
                    {unit.unit_number}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "20%" }]}>
                    {unit.area.toFixed(1)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "25%" }]}>
                    {unit.is_vacant ? "-" : krw(unit.monthly_rent)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "20%" }]}>
                    {unit.deposit ? krw(unit.deposit) : "-"}
                  </Text>
                  <Text style={[styles.tableCell, { width: "10%" }]}>
                    {unit.is_vacant ? "●" : ""}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* 금융 조건 */}
        {financing && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>금융 조건</Text>
            <View style={styles.table}>
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: "30%" }]}>
                  자기자본
                </Text>
                <Text style={[styles.tableCellRight, { width: "70%" }]}>
                  {krw(financing.equity)}
                </Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: "30%" }]}>대출금</Text>
                <Text style={[styles.tableCellRight, { width: "70%" }]}>
                  {krw(financing.loan_amount)}
                </Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: "30%" }]}>
                  대출금리
                </Text>
                <Text style={[styles.tableCellRight, { width: "70%" }]}>
                  {pct(financing.interest_rate)}
                </Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: "30%" }]}>
                  대출 기간
                </Text>
                <Text style={[styles.tableCellRight, { width: "70%" }]}>
                  {financing.loan_term_months}개월
                </Text>
              </View>
              {financing.grace_period_months > 0 && (
                <View style={styles.tableRow}>
                  <Text style={[styles.tableCell, { width: "30%" }]}>
                    거치 기간
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "70%" }]}>
                    {financing.grace_period_months}개월
                  </Text>
                </View>
              )}
              <View style={styles.tableRowLast}>
                <Text style={[styles.tableCell, { width: "30%" }]}>
                  상환 방식
                </Text>
                <Text style={[styles.tableCellRight, { width: "70%" }]}>
                  {repaymentLabel[financing.repayment_method] ??
                    financing.repayment_method}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 매각 가정 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>매각 가정</Text>
          <View style={styles.table}>
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { width: "30%" }]}>
                보유 기간
              </Text>
              <Text style={[styles.tableCellRight, { width: "70%" }]}>
                {saleAssumption.holding_period_years}년
              </Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { width: "30%" }]}>
                매각가 산정
              </Text>
              <Text style={[styles.tableCellRight, { width: "70%" }]}>
                {salePriceLabel[saleAssumption.sale_price_method] ??
                  saleAssumption.sale_price_method}
              </Text>
            </View>
            {saleAssumption.sale_price_method === "annual_growth_rate" &&
              saleAssumption.annual_growth_rate && (
                <View style={styles.tableRowLast}>
                  <Text style={[styles.tableCell, { width: "30%" }]}>
                    연간 상승률
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "70%" }]}>
                    {pct(saleAssumption.annual_growth_rate)}
                  </Text>
                </View>
              )}
            {saleAssumption.sale_price_method === "exit_cap_rate" &&
              saleAssumption.exit_cap_rate && (
                <View style={styles.tableRowLast}>
                  <Text style={[styles.tableCell, { width: "30%" }]}>
                    출구 Cap Rate
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "70%" }]}>
                    {pct(saleAssumption.exit_cap_rate)}
                  </Text>
                </View>
              )}
            {saleAssumption.sale_price_method === "manual" &&
              saleAssumption.manual_sale_price && (
                <View style={styles.tableRowLast}>
                  <Text style={[styles.tableCell, { width: "30%" }]}>
                    매각 예정가
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "70%" }]}>
                    {krw(saleAssumption.manual_sale_price)}
                  </Text>
                </View>
              )}
          </View>
        </View>
      </Page>

      {/* 페이지 3: 연도별 현금흐름 전체 + 세금 내역 */}
      <Page size="A4" style={styles.page}>
        <BrandingHeader
          userProfile={data.userProfile}
          generatedAt={generatedAt}
        />

        {/* 연도별 현금흐름 전체 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>연도별 현금흐름 (전체)</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { width: "7%" }]}>
                연도
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "18%" }]}>
                총 임대수입
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "18%" }]}>
                공실 손실
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "18%" }]}>
                운영 비용
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "14%" }]}>
                NOI
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "14%" }]}>
                원리금
              </Text>
              <Text style={[styles.tableHeaderCell, { width: "11%" }]}>
                순현금
              </Text>
            </View>
            {annual_cash_flows.map((flow, i) => {
              const isLast = i === annual_cash_flows.length - 1;
              return (
                <View
                  key={flow.year}
                  style={isLast ? styles.tableRowLast : styles.tableRow}
                >
                  <Text style={[styles.tableCell, { width: "7%" }]}>
                    {flow.year}Y
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "18%" }]}>
                    {krw(flow.gross_rental_income)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "18%" }]}>
                    {krw(flow.vacancy_loss)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "18%" }]}>
                    {krw(flow.operating_expenses)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "14%" }]}>
                    {krw(flow.net_operating_income)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "14%" }]}>
                    {krw(flow.debt_service)}
                  </Text>
                  <Text style={[styles.tableCellRight, { width: "11%" }]}>
                    {krw(flow.net_cash_flow)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* 세금 내역 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>세금 내역</Text>
          <View style={styles.taxGrid}>
            <View style={styles.taxCard}>
              <Text style={styles.taxLabel}>취득세 (취득 시)</Text>
              <Text style={styles.taxValue}>
                {krw(tax_details.acquisition_tax)}
              </Text>
            </View>
            <View style={styles.taxCard}>
              <Text style={styles.taxLabel}>매입 중개수수료</Text>
              <Text style={styles.taxValue}>
                {krw(tax_details.brokerage_fee)}
              </Text>
            </View>
            <View style={styles.taxCard}>
              <Text style={styles.taxLabel}>재산세 (연간)</Text>
              <Text style={styles.taxValue}>
                {krw(tax_details.property_tax)}
              </Text>
            </View>
            <View style={styles.taxCard}>
              <Text style={styles.taxLabel}>임대소득세 (연간)</Text>
              <Text style={styles.taxValue}>
                {krw(tax_details.rental_income_tax)}
              </Text>
            </View>
            <View style={styles.taxCard}>
              <Text style={styles.taxLabel}>양도소득세 (매각 시)</Text>
              <Text style={styles.taxValue}>
                {krw(tax_details.transfer_tax)}
              </Text>
            </View>
          </View>
          <View style={styles.taxTotal}>
            <Text style={styles.taxTotalLabel}>총 세금 부담 합계</Text>
            <Text style={styles.taxTotalValue}>
              {krw(tax_details.total_tax)}
            </Text>
          </View>
        </View>
      </Page>
    </>
  );
}
