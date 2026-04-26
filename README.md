# BuildingBrief

서울·수도권 꼬마빌딩(50~100억) 거래를 다루는 **상업용 부동산 중개사를 위한 B2B SaaS**. 복잡한 수익률 계산과 시나리오 비교를 자동화하고 고객 제안용 PDF를 즉시 생성한다. 엑셀로 30분 걸리던 수익률 분석을 5초로 단축하는 것이 핵심 가치 제안이다.

---

## 주요 기능

- **매물 자동 채움** — 주소 입력 시 공공데이터 API(건물 등기, 공시지가, 용도지역 등)로 기본 정보 자동 입력
- **수익률 계산 엔진** — IRR, NPV, Cap Rate, DSCR, Cash-on-Cash 등 핵심 지표를 한국 세법 기준(2026년)으로 자동 계산
- **시나리오 비교** — Bear / Base / Bull 3가지 시나리오를 슬라이더로 파라미터를 조정하며 병렬 비교
- **세금 자동 계산** — 취득세(4.6%), 종합부동산세(별도합산), 건물 재산세(0.25%), 임대소득세, 양도소득세까지 통합 계산
- **PDF 보고서 출력** — Puppeteer 기반 A4 PDF, SVG 차트 포함 고품질 제안서 즉시 다운로드
- **법인/개인 소유자 분기** — 소유자 유형에 따라 세금 계산 로직 자동 분기
- **중개사 전용 가정값 템플릿** — 자주 쓰는 분석 가정값을 템플릿으로 저장·재사용
- **네이버 지도 연동** — 매물 위치 시각화 및 주변 실거래가 조회

---

## 기술 스택

| 영역      | 기술                        |
| --------- | --------------------------- |
| Framework | Next.js 16.2.3 (App Router) |
| Language  | TypeScript 5 (strict)       |
| Styling   | Tailwind CSS v4 + shadcn/ui |
| State     | Zustand                     |
| Form      | React Hook Form + Zod       |
| Database  | Supabase (PostgreSQL)       |
| Auth      | Supabase Auth               |
| Charts    | Recharts                    |
| PDF       | Puppeteer + SVG             |
| Maps      | react-naver-maps            |
| Test      | Vitest + Playwright         |

---

## 시작하기

### 사전 요구사항

- Node.js 20+
- pnpm
- Supabase 프로젝트 (Cloud 또는 로컬)
- 네이버 클라우드 플랫폼 API 키
- 공공데이터포털 API 키 (data.go.kr)

### 설치

```bash
pnpm install
```

### 환경변수 설정

`.env.local` 파일을 생성하고 아래 값을 채운다.

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Naver Maps
NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID=

# 공공데이터 API
PUBLIC_DATA_API_KEY=
```

### DB 마이그레이션

```bash
# 로컬 Supabase 스택 시작 (Docker 필요)
supabase start

# 마이그레이션 적용
supabase db push
```

### 개발 서버

```bash
pnpm dev
```

> 로컬 HTTPS로 실행된다 (`https://localhost:3000`). Playwright E2E 테스트는 반드시 HTTPS URL을 사용해야 한다.

---

## 프로젝트 구조

```
src/
├── app/
│   ├── (auth)/               # 로그인·회원가입
│   ├── (dashboard)/          # 매물 목록, 위저드, 분석 결과
│   │   ├── properties/       # 매물 관리
│   │   ├── wizard/           # 매물 입력 위저드 (Step 0~5)
│   │   ├── templates/        # 가정값 템플릿 관리
│   │   └── reference-data/   # 참고 데이터
│   └── api/
│       ├── address/search/   # 주소 검색
│       ├── pdf/generate/     # PDF 다운로드
│       └── property/autofill/# 공공데이터 자동 채움
├── components/
│   ├── ui/                   # shadcn/ui 기본 컴포넌트
│   ├── analysis/             # 시나리오 비교·차트·결과
│   ├── property/             # 매물 카드·지도·실거래가
│   ├── wizard/               # 위저드 스텝 컴포넌트
│   ├── pdf/                  # PDF 렌더링 컴포넌트
│   └── shared/               # 공통 레이아웃·헤더
├── lib/
│   ├── calculations/         # 수익률 계산 엔진
│   │   └── tax/              # 세금 계산 (취득세·재산세·소득세·양도세)
│   ├── pdf/                  # Puppeteer PDF 생성
│   ├── public-api/           # 공공데이터 API 클라이언트
│   └── supabase/             # Supabase 클라이언트 (server/client)
└── types/
    ├── index.ts              # 전역 타입 정의
    └── supabase.ts           # Supabase 자동생성 타입
```

---

## 주요 명령어

```bash
# 개발
pnpm dev          # 개발 서버 (HTTPS)
pnpm build        # 프로덕션 빌드
pnpm start        # 프로덕션 서버

# 검증
pnpm typecheck    # TypeScript 타입 검사
pnpm lint         # ESLint
pnpm test         # 단위 테스트 (Vitest)
pnpm test:watch   # 테스트 watch 모드
pnpm test:e2e     # E2E 테스트 (Playwright)

# 코드 품질
pnpm format       # Prettier 포맷팅

# DB
supabase start    # 로컬 Supabase 스택 시작
supabase stop     # 로컬 Supabase 종료
supabase db push  # 로컬 → 원격 스키마 반영
supabase gen types typescript --project-id <id> > src/types/supabase.ts
```

---

## 수익률 계산 엔진

`src/lib/calculations/` 에 위치하며 한국 상업용 부동산 세법을 정확히 반영한다.

| 모듈                       | 역할               |
| -------------------------- | ------------------ |
| `index.ts`                 | 통합 계산 진입점   |
| `noi.ts`                   | 순영업이익(NOI)    |
| `cash-flow.ts`             | 연도별 현금흐름    |
| `irr.ts`                   | 내부수익률(IRR)    |
| `npv.ts`                   | 순현재가치(NPV)    |
| `cap-rate.ts`              | 자본환원율         |
| `dscr.ts`                  | 부채상환비율       |
| `cash-on-cash.ts`          | 현금수익률         |
| `loan.ts`                  | 대출 상환 스케줄   |
| `scenario.ts`              | 시나리오 변동 계산 |
| `tax/acquisition-tax.ts`   | 취득세 (4.6%)      |
| `tax/property-tax.ts`      | 재산세·종부세      |
| `tax/income-tax.ts`        | 임대소득세         |
| `tax/capital-gains-tax.ts` | 양도소득세         |

> 계산 엔진은 `.claude/rules/calculation-engine.md` 에 정의된 불변 원칙을 따른다. IRR 초기 투자에 취득세·중개수수료 반드시 포함, 종부세 별도합산(기본공제 80억) 적용 등.

---

## DB 스키마

Supabase PostgreSQL 기반. 모든 테이블에 RLS(Row Level Security) 활성화.

| 테이블                 | 역할                                |
| ---------------------- | ----------------------------------- |
| `profiles`             | 사용자 프로필 (auth.users 1:1 연동) |
| `properties`           | 매물 기본 정보                      |
| `lease_units`          | 임대 호실 정보 (property 1:N)       |
| `financing_conditions` | 대출 조건                           |
| `sale_assumptions`     | 매각 가정값                         |
| `analysis_results`     | 계산 결과 스냅샷 (JSONB)            |
| `assumption_templates` | 중개사 전용 가정값 템플릿           |

---

## PDF 보고서

`src/lib/pdf/` 에서 Puppeteer + 순수 SVG 방식으로 A4 PDF를 생성한다.

- 차트는 `chart-svg.ts` 에서 SVG로 직접 생성 (Recharts 의존 없음)
- 두 차트 모두 `viewBox="0 0 1034 460"` 고정 — 연도 수에 무관하게 높이 일정
- `/api/pdf/generate` 엔드포인트로 다운로드

> PDF 관련 파일(`print-template.ts`, `chart-svg.ts`, `puppeteer.ts`)은 화면 디자인이 변경되지 않는 한 수정하지 않는다.

---

## 분석 가정 및 한계

이 서비스가 상정하는 전제 조건과, 현재 버전에서 지원하지 않는 상황을 명시한다.

### 가정하는 전제 조건

| 항목      | 가정                                       |
| --------- | ------------------------------------------ |
| 소유자    | 단독 소유 — 개인 1인 또는 법인 1개         |
| 건물 유형 | 상업용 (근린생활시설·업무시설)             |
| 대출      | 단일 금융기관, 단일 대출 상품              |
| 임대 구조 | 보증금 + 월세 (보증금 전환율 연 5.5% 기본) |
| 세법 기준 | 2026년 한국 세법                           |
| 적용 지역 | 도시지역 (재산세 도시지역분 14% 가산 적용) |
| 취득 방식 | 일반 매매 거래                             |

### 지원하지 않는 상황

아래 경우는 계산 결과가 실제와 크게 달라질 수 있으므로 이 서비스를 사용하지 않아야 한다.

**소유 구조**

- **공동 매입** — 2인 이상이 지분으로 나눠 소유하는 경우. 지분별 세금 배분, 공동 명의 종부세 합산 배제 등이 반영되지 않는다.
- **다중 건물 포트폴리오** — 여러 건물을 합산한 포트폴리오 분석 불가. 매물 1개 단위로만 분석한다.
- **외국인·비거주자 취득** — 외국인 추가 취득세(20%p 중과 등) 미반영.

**대출 구조**

- **복수 대출** — 선순위·후순위 대출 혼합, 1·2금융권 동시 이용 시 정확한 이자·DSCR 계산 불가.

**건물 유형 및 용도**

- **주거·상업 혼합 건물** — 같은 건물 내 주거용(주택)과 상업용이 공존하는 경우, 주거 부분에 적용되어야 할 주택 세율(재산세 누진, 종부세 주택 합산 등)이 반영되지 않는다.
- **법인 소유 주택** — 법인 주택 취득세 중과(12%), 종합부동산세 추가세율 미적용.

**취득 방식**

- **증여·상속** — 취득가액 산정 방식 및 세율이 매매와 다르며, 이 서비스는 증여·상속 취득을 지원하지 않는다.

**세금 계산 범위**

- **법인 배당세** — 법인 소유 시 세후 이익을 주주가 배당으로 수령할 때 발생하는 개인 소득세를 계산에 포함하지 않는다.
- **부가가치세 환급** — 일반과세 사업자(isVATRegistered: true) 설정 시 건물분 매입 부가세 환급을 가정하지만, 이후 임대 기간 중 발생하는 부가세 신고·납부 흐름은 현금흐름에 반영하지 않는다.
- **임대료 인상 상한** — 상가건물 임대차보호법상 연 5% 인상 상한이 자동으로 적용되지 않는다. 임대료 성장률은 사용자가 직접 입력해야 한다.

**기타**

- **전세보증금 운용수익** — 보증금만 있고 월세가 없는 전세 구조에서 보증금 운용에 따른 이자·수익은 계산에 포함하지 않는다.
- **대규모 자본적 지출(리모델링·재건축)** — CapEx는 연간 고정 금액 입력만 지원한다. 공사 기간 중 공실, 일시적 비용 급증 등 리모델링 시나리오는 모델링되지 않는다.

---

## 라이선스

Private — All rights reserved.
