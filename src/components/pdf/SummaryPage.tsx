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
  pageTitle: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 4,
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
  pageSubtitle: {
    fontSize: 10,
    color: "#000000",
    marginBottom: 18,
    fontFamily: "NotoSansKR",
  },
  section: {
    marginBottom: 16,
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
  // 매물 기본 정보 그리드
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  infoCell: {
    width: "30%",
    backgroundColor: "#F0F0F0",
    padding: 7,
  },
  infoCellLabel: {
    fontSize: 7,
    color: "#000000",
    marginBottom: 3,
    fontFamily: "NotoSansKR",
    fontWeight: 700,
  },
  infoCellValue: {
    fontSize: 10,
    fontWeight: 700,
    color: "#000000",
    fontFamily: "NotoSansKR",
  },
  // KPI 카드
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  kpiCard: {
    width: "18%",
    border: "1px solid #000000",
    padding: 7,
  },
  kpiLabel: {
    fontSize: 7,
    color: "#000000",
    marginBottom: 4,
    fontFamily: "NotoSansKR",
    fontWeight: 700,
  },
  kpiValue: {
    fontSize: 14,
    fontWeight: 700,
    color: "#1A56DB",
    fontFamily: "NotoSansKR",
  },
  kpiSub: {
    fontSize: 7,
    color: "#000000",
    marginTop: 1,
    fontFamily: "NotoSansKR",
  },
  // 현금흐름 테이블
  table: {
    border: "1px solid #000000",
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
  col0: { width: "8%" },
  col1: { width: "19%" },
  col2: { width: "19%" },
  col3: { width: "16%" },
  col4: { width: "19%" },
  col5: { width: "19%" },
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

export function SummaryPage({ data }: { data: PDFReportData }) {
  const { property, leaseUnits, financing, saleAssumption, analysisOutput } =
    data;

  const generatedAt = fmtDate(new Date().toISOString());

  // 현금흐름 미리보기: 처음 5년 + 마지막 연도(매각)
  const previewFlows = analysisOutput.annual_cash_flows.slice(0, 5);
  const lastFlow =
    analysisOutput.annual_cash_flows[
      analysisOutput.annual_cash_flows.length - 1
    ];
  if (
    lastFlow &&
    analysisOutput.annual_cash_flows.length > 5 &&
    !previewFlows.includes(lastFlow)
  ) {
    previewFlows.push(lastFlow);
  }

  const totalMonthlyRent = leaseUnits
    .filter((u) => !u.is_vacant)
    .reduce((sum, u) => sum + u.monthly_rent, 0);

  return (
    <Page size="A4" style={styles.page}>
      <BrandingHeader
        userProfile={data.userProfile}
        generatedAt={generatedAt}
      />

      {/* 제목 */}
      <Text style={styles.pageTitle}>수익률 분석 보고서</Text>
      <Text style={styles.pageSubtitle}>{property.address}</Text>

      {/* 매물 기본 정보 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>매물 기본 정보</Text>
        <View style={styles.infoGrid}>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>매수가</Text>
            <Text style={styles.infoCellValue}>
              {krw(property.purchase_price)}
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>토지면적</Text>
            <Text style={styles.infoCellValue}>
              {property.land_area?.toFixed(1) ?? "-"}㎡
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>연면적</Text>
            <Text style={styles.infoCellValue}>
              {property.building_area?.toFixed(1) ?? "-"}㎡
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>층수</Text>
            <Text style={styles.infoCellValue}>
              {property.floors ? `지상 ${property.floors}층` : "-"}
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>임대 호실 수</Text>
            <Text style={styles.infoCellValue}>{leaseUnits.length}호실</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>월 임대료 합계</Text>
            <Text style={styles.infoCellValue}>{krw(totalMonthlyRent)}</Text>
          </View>
          {financing && (
            <>
              <View style={styles.infoCell}>
                <Text style={styles.infoCellLabel}>자기자본</Text>
                <Text style={styles.infoCellValue}>
                  {krw(financing.equity)}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoCellLabel}>대출금</Text>
                <Text style={styles.infoCellValue}>
                  {krw(financing.loan_amount)}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoCellLabel}>대출금리</Text>
                <Text style={styles.infoCellValue}>
                  {pct(financing.interest_rate)}
                </Text>
              </View>
            </>
          )}
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>보유 기간</Text>
            <Text style={styles.infoCellValue}>
              {saleAssumption.holding_period_years}년
            </Text>
          </View>
        </View>
      </View>

      {/* 핵심 KPI */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>핵심 지표</Text>
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Cap Rate</Text>
            <Text style={styles.kpiValue}>{pct(analysisOutput.cap_rate)}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>IRR</Text>
            <Text style={styles.kpiValue}>
              {analysisOutput.irr < 0 ? "계산불가" : pct(analysisOutput.irr)}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Cash-on-Cash</Text>
            <Text style={styles.kpiValue}>
              {pct(analysisOutput.cash_on_cash_return)}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>월 순현금흐름</Text>
            <Text style={styles.kpiValue}>
              {krw(analysisOutput.monthly_cash_flow)}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>NPV</Text>
            <Text style={styles.kpiValue}>{krw(analysisOutput.npv)}</Text>
          </View>
        </View>
      </View>

      {/* 현금흐름 미리보기 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>연도별 현금흐름 (요약)</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.col0]}>연도</Text>
            <Text style={[styles.tableHeaderCell, styles.col1]}>
              총 임대수입
            </Text>
            <Text style={[styles.tableHeaderCell, styles.col2]}>운영비용</Text>
            <Text style={[styles.tableHeaderCell, styles.col3]}>NOI</Text>
            <Text style={[styles.tableHeaderCell, styles.col4]}>
              원리금 상환
            </Text>
            <Text style={[styles.tableHeaderCell, styles.col5]}>
              순현금흐름
            </Text>
          </View>
          {previewFlows.map((flow, i) => {
            const isLast =
              i === previewFlows.length - 1 &&
              analysisOutput.annual_cash_flows.length > 5;
            const rowStyle =
              i === previewFlows.length - 1
                ? styles.tableRowLast
                : styles.tableRow;
            return (
              <View key={flow.year} style={rowStyle}>
                <Text style={[styles.tableCell, styles.col0]}>
                  {isLast ? `${flow.year}Y*` : `${flow.year}Y`}
                </Text>
                <Text style={[styles.tableCellRight, styles.col1]}>
                  {krw(flow.gross_rental_income)}
                </Text>
                <Text style={[styles.tableCellRight, styles.col2]}>
                  {krw(flow.operating_expenses)}
                </Text>
                <Text style={[styles.tableCellRight, styles.col3]}>
                  {krw(flow.net_operating_income)}
                </Text>
                <Text style={[styles.tableCellRight, styles.col4]}>
                  {krw(flow.debt_service)}
                </Text>
                <Text style={[styles.tableCellRight, styles.col5]}>
                  {krw(flow.net_cash_flow)}
                </Text>
              </View>
            );
          })}
        </View>
        {analysisOutput.annual_cash_flows.length > 5 && (
          <Text
            style={{
              fontSize: 7,
              color: "#9CA3AF",
              marginTop: 4,
              fontFamily: "NotoSansKR",
            }}
          >
            * 마지막 행은 매각 연도 (보유기간{" "}
            {saleAssumption.holding_period_years}년차)
          </Text>
        )}
      </View>
    </Page>
  );
}
