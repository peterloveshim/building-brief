# ROADMAP.md

> 마지막 업데이트: 2026-04-13  
> 기반 문서: `docs/PRD.md` (BuildingBrief MVP PRD)

## 프로젝트 개요

BuildingBrief는 서울/수도권 꼬마빌딩(50~100억 이하) 거래를 다루는 상업용 부동산 중개사를 위한 B2B SaaS로, 복잡한 수익률 계산과 시나리오 비교를 자동화하고 고객 제안용 PDF를 즉시 생성할 수 있게 한다. 엑셀로 30분 걸리던 수익률 분석을 5초로 단축하는 것이 핵심 가치 제안이다.

**목표**: MVP 6개월 내 무료 베타 출시, 베타 사용자 50명 확보, 베타 피드백 반영 후 유료 전환

---

## 전체 로드맵 요약

| Phase     | 목표                                        | 예상 기간 | 상태      |
| --------- | ------------------------------------------- | --------- | --------- |
| Phase 1   | 프로젝트 기반 + 인증 + DB 설계              | 4주       | 🟡 진행중 |
| Phase 2   | 공공데이터 파이프라인 + 매물 입력 자동 채움 | 4주       | ⬜ 예정   |
| Phase 3   | 수익률 계산 엔진 (핵심)                     | 4주       | ⬜ 예정   |
| Phase 4   | 위저드 입력 UI + 결과 대시보드              | 5주       | ✅ 완료   |
| Phase 4.5 | 법인/개인 소유자 유형 분기 분석             | 1주       | ✅ 완료   |
| Phase 4.6 | 법인 세금 계산 엔진 정확도 개선             | 1주       | ✅ 완료   |
| Phase 5   | 시나리오 비교 + PDF 출력                    | 4주       | ✅ 완료   |
| Phase 6   | 통합 테스트 + 무료 베타 출시 + 개선         | 4주       | ⬜ 예정   |
| Phase 7   | 구독 결제 연동 + 유료 전환 (베타 이후)      | 4주       | ⬜ 예정   |

**총 예상 기간**: Phase 1~6 약 25주 (무료 베타), Phase 7 약 4주 (유료 전환)

---

## 가정사항 (Assumptions)

PRD에서 불명확한 부분에 대한 가정:

1. **공공데이터 API 키**: 개발 시작 전 data.go.kr 에서 9개 API 활용 신청이 완료된 상태로 가정
2. **Naver Maps API**: 네이버 클라우드 플랫폼 API 키 발급 완료로 가정
3. **Supabase 프로젝트**: Supabase Cloud 프로젝트(`riuivklwfsfnbkksplah`) 생성 및 전체 마이그레이션(00001~00008) 적용 완료. Resend SMTP 연동으로 이메일 인증 정상 동작 확인
4. **무료 베타 전략**: Phase 1~6은 모든 기능을 제한 없이 무료로 개방. 결제/구독/티어 제한은 베타 피드백 수집 후 Phase 7에서 구현
5. **사업자 정보 필요 항목**: 토스페이먼츠 계약, 사업자등록증이 필요한 모든 작업은 베타 이후(Phase 7)로 연기
6. **세금 계산**: 2026년 기준 세율표 적용, 세법 변경 시 별도 업데이트 필요
7. **모바일 대응**: 반응형 디자인 적용하되 데스크톱 우선 개발
8. **공공 API 호출 제한**: 일일 호출 한도가 있으므로 캐싱 전략 필수

---

## Phase 1: 프로젝트 기반 + 인증 + DB 설계

**목표**: 프로젝트 구조 확립, Supabase DB 스키마 구축, 인증 플로우 완성  
**기간**: 4주 (Month 1)  
**완료 기준**: 이메일/Google 로그인으로 매물 목록 페이지 진입 가능, 모든 테이블 RLS 정책 적용 완료

### 1.1 프로젝트 초기 설정

#### 환경 구성

- [x] Feature-based Architecture 디렉토리 구조 생성 (`src/features/auth/`, `src/features/property/`, `src/features/analysis/`, `src/features/subscription/`, `src/shared/`, `src/lib/`) `(M)` — ⚠️ `src/components/` 구조로 대체 구현됨
- [x] shadcn/ui 초기화 및 기본 컴포넌트 설치 (Button, Input, Card, Dialog, Form, Table, Tabs, Badge, Tooltip, Slider) `(M)`
- [x] 공통 레이아웃 구성 — 인증 여부에 따른 라우트 그룹 (`src/app/(public)/`, `src/app/(auth)/`, `src/app/(dashboard)/`) `(M)` — ⚠️ `(public)` 없음, login/signup이 `(auth)`에 위치
- [x] 환경변수 설정 (`.env.local`) — Supabase URL/Anon Key/Service Role Key, Naver Maps Client ID, 공공데이터 API 키 `(S)`
- [x] ESLint + TypeScript strict 설정 확인, Vitest + Playwright 테스트 환경 구성 `(M)`
- [x] GitHub Actions CI 파이프라인 구성 (typecheck + lint + test) `(M)`

### 1.2 Supabase DB 스키마 설계 — `F008`, `F010`

#### 타입 & 스키마

- [x] `src/features/auth/types.ts` — `User` 관련 타입 정의 (subscription_tier enum: `free` | `pro` | `team`) `(S)` — ⚠️ 실제 경로: `src/types/index.ts`
- [x] `src/features/property/types.ts` — `Property`, `LeaseUnit`, `FinancingCondition`, `SaleAssumption` 타입 정의 `(M)` — ⚠️ 실제 경로: `src/types/index.ts`
- [x] `src/features/analysis/types.ts` — `AnalysisResult` 타입 정의 (annual_cash_flows, tax_details JSON 구조 포함) `(M)` — ⚠️ 실제 경로: `src/types/index.ts`
- [ ] ~~`src/features/subscription/types.ts`~~ — 베타 이후(Phase 7)에서 구현

#### DB & Supabase

- [x] Supabase 마이그레이션: `users` 테이블 생성 (Supabase Auth 연동, subscription_tier, monthly_analysis_count) `(M)` — `00001_create_profiles.sql`
- [x] Supabase 마이그레이션: `properties` 테이블 생성 (PRD 데이터 모델 기준 모든 필드, user_id FK) `(M)` — `00002_create_properties.sql`
- [x] Supabase 마이그레이션: `lease_units` 테이블 생성 (property_id FK, 동적 행 지원) `(S)` — `00003_create_lease_units.sql`
- [x] Supabase 마이그레이션: `financing_conditions` 테이블 생성 (property_id FK, repayment_method enum) `(S)` — `00004_create_financing_conditions.sql`
- [x] Supabase 마이그레이션: `sale_assumptions` 테이블 생성 (property_id FK, sale_price_method enum) `(S)` — `00005_create_sale_assumptions.sql`
- [x] Supabase 마이그레이션: `analysis_results` 테이블 생성 (property_id FK, jsonb 필드) `(S)` — `00006_create_analysis_results.sql`
- [ ] ~~Supabase 마이그레이션: `subscriptions` 테이블~~ — 베타 이후(Phase 7)에서 생성
- [x] 모든 테이블 RLS 정책 설정 — 사용자는 자신의 데이터만 CRUD 가능 `(L)`
- [x] `supabase gen types typescript` 실행하여 `src/types/supabase.ts` 생성 `(S)`

#### DB 테스트 (Playwright MCP)

- [x] 정상 케이스: RLS 적용 상태에서 로그인 사용자가 자신의 데이터만 조회되는지 확인 `(S)` — `e2e/rls.spec.ts`
- [x] 에러 케이스: 비인증 상태에서 API 호출 시 401 반환 확인 `(S)` — `e2e/rls.spec.ts`
- [x] 엣지 케이스: 다른 사용자의 property_id로 lease_units 조회 시 빈 결과 반환 확인 `(S)` — `e2e/rls.spec.ts`

### 1.3 인증 시스템 — `F010`

#### API / Server Action

- [x] `src/lib/supabase/client.ts` — 브라우저용 Supabase 클라이언트 생성 `(S)`
- [x] `src/lib/supabase/server.ts` — 서버용 Supabase 클라이언트 생성 (쿠키 기반 세션) `(S)`
- [x] `src/lib/supabase/middleware.ts` — 세션 갱신 미들웨어 (`updateSession` 패턴) `(M)`
- [x] `src/middleware.ts` — 인증 미들웨어 (비인증 시 `/login` 리디렉션, 인증 시 `/properties` 리디렉션) `(M)`
- [x] `src/features/auth/actions.ts` — Server Actions: `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`, `signOut` `(M)` — ⚠️ 실제 경로: `src/components/auth/actions.ts`
- [x] Supabase Auth Google OAuth Provider 설정 (Supabase Dashboard) `(S)` — Google Client ID/Secret 입력 완료, OAuth 버튼 클릭 시 외부 URL 리디렉션 E2E 확인

#### 인증 API 테스트 (Playwright MCP)

- [x] 정상 케이스: 이메일 회원가입 -> 로그인 -> 매물 목록 페이지 진입 성공 `(S)`
- [x] 정상 케이스: Google OAuth 로그인 플로우 (리디렉션 확인) `(S)`
- [x] 에러 케이스: 중복 이메일 가입 시 에러 메시지 표시 `(S)`
- [x] 에러 케이스: 잘못된 비밀번호 로그인 시 에러 메시지 표시 `(S)`
- [x] 엣지 케이스: 비인증 상태에서 `/properties` 접근 시 `/login`으로 리디렉션 `(S)`

#### UI 컴포넌트

- [x] `src/features/auth/components/SignUpForm.tsx` — 회원가입 폼 (이메일/비밀번호 + Zod 검증 + Google OAuth 버튼) `(M)` — ⚠️ 실제 경로: `src/components/auth/SignUpForm.tsx`
- [x] `src/features/auth/components/LoginForm.tsx` — 로그인 폼 (이메일/비밀번호 + Google OAuth 버튼) `(M)` — ⚠️ 실제 경로: `src/components/auth/LoginForm.tsx`
- [x] `src/app/(public)/login/page.tsx` — 로그인 페이지 `(S)` — ⚠️ 실제 경로: `src/app/(auth)/login/page.tsx`
- [x] `src/app/(public)/signup/page.tsx` — 회원가입 페이지 `(S)` — ⚠️ 실제 경로: `src/app/(auth)/signup/page.tsx`
- [x] `src/app/(public)/auth/callback/route.ts` — OAuth 콜백 처리 `(S)` — ⚠️ 실제 경로: `src/app/(auth)/auth/callback/route.ts`
- [x] `src/shared/components/Header.tsx` — 공통 헤더 (로고, 네비게이션, 사용자 메뉴/로그아웃) `(M)` — ⚠️ 실제 경로: `src/components/shared/Header.tsx`

#### UI 테스트 (Playwright MCP)

- [x] 회원가입 폼 유효성 검증 동작 확인 (빈 필드, 짧은 비밀번호, 잘못된 이메일 형식) `(S)`
- [x] 로그인 성공 후 헤더에 사용자 정보 표시 확인 `(S)` — `e2e/header.spec.ts`
- [x] 로그아웃 후 랜딩 페이지 리디렉션 확인 `(S)` — `e2e/header.spec.ts`

### 1.4 랜딩 페이지

#### UI 컴포넌트

- [x] `src/app/(public)/page.tsx` — 랜딩 페이지 (서비스 소개, 핵심 가치 제안, "무료 베타 참여하기" CTA 버튼) `(L)` — ⚠️ 실제 경로: `src/app/page.tsx`

### Phase 1 마일스톤

- [x] 마일스톤 1: 모든 DB 테이블 생성 + RLS 정책 적용 완료 — Supabase Cloud에 00001~00008 마이그레이션 적용 확인
- [x] 마일스톤 2: 이메일 회원가입/로그인 + Google OAuth 동작 확인 — Playwright E2E 14/14 통과 (auth-guard 3건, login 5건, signup 6건)
- [x] 마일스톤 3: 인증된 사용자가 빈 매물 목록 페이지를 볼 수 있음 — `e2e/auth-guard.spec.ts` (마일스톤 3 테스트 추가)

---

## Phase 2: 공공데이터 파이프라인 + 매물 입력 자동 채움

**목표**: 9개 공공데이터 API 연동 완성, 주소 검색 시 건물 정보 자동 채움 + Naver Map 표시  
**기간**: 4주 (Month 2)  
**완료 기준**: 주소 검색 -> 건축물대장/토지대장/공시지가 자동 채움 + 지도 마커 표시, 주변 실거래가 참고치 표시

### 2.1 공공데이터 API 클라이언트 — `F001`, `F009`

#### 타입 & 스키마

- [x] `src/features/reference-data/types.ts` — 공공데이터 API 응답 타입 정의 (건축물대장, 토지대장, 공시지가, 실거래가, 임대차, 용도지역, 시가표준액, 지오코딩) `(L)` — ⚠️ 실제 경로: `src/types/index.ts`

#### API / Server Action

- [x] `src/lib/public-api/client.ts` — 공공데이터 API 공통 클라이언트 (인증, 에러 핸들링, 재시도, Rate Limiting) `(M)`
- [x] `src/lib/public-api/building-register.ts` — 건축물대장 API (층수, 면적, 용도, 준공연도) `(M)`
- [x] `src/lib/public-api/land-register.ts` — 토지대장 API (토지 면적, 지목) `(M)`
- [x] `src/lib/public-api/land-price.ts` — 개별공시지가 API `(S)`
- [x] `src/lib/public-api/building-standard-price.ts` — 건물 시가표준액 API `(S)`
- [x] `src/lib/public-api/zoning.ts` — 용도지역/지구 API (용적률/건폐율 상한) `(S)`
- [x] `src/lib/public-api/real-transaction.ts` — 실거래가 API (아파트/빌라/오피스텔/상업용 매매) `(M)`
- [x] `src/lib/public-api/lease-transaction.ts` — 상가건물 임대차 실거래가 API `(M)`
- [x] `src/lib/public-api/geocoding.ts` — 주소->좌표 지오코딩 API `(S)`
- [x] `src/features/reference-data/actions.ts` — Server Action: `fetchBuildingInfo(address)` 통합 조회 (건축물대장 + 토지대장 + 공시지가 + 용도지역 한번에) `(L)` — ⚠️ 실제 경로: `src/components/reference-data/actions.ts`
- [x] `src/features/reference-data/actions.ts` — Server Action: `fetchNearbyTransactions(address, radius)` 주변 실거래가 조회 `(M)` — ⚠️ 실제 경로: `src/components/reference-data/actions.ts`
- [x] `src/features/reference-data/actions.ts` — Server Action: `fetchNearbyLeaseRates(address)` 주변 임대료 조회 `(M)` — ⚠️ 실제 경로: `src/components/reference-data/actions.ts`

#### 공공데이터 API 테스트 (Playwright MCP)

- [x] 정상 케이스: 유효한 주소로 건축물대장 조회 시 건물 정보 반환 확인 `(S)` — `e2e/reference-data.spec.ts` (autofill API 통합 테스트)
- [x] 정상 케이스: 좌표 기반 주변 실거래가 조회 시 데이터 반환 확인 `(S)` — Mock 모드로 `src/test/public-api.test.ts`에서 검증
- [x] 에러 케이스: 존재하지 않는 주소 조회 시 적절한 에러 메시지 반환 `(S)` — `e2e/autofill-api.spec.ts` (422 처리)
- [x] 에러 케이스: 공공데이터 API 서버 타임아웃 시 캐시 폴백 또는 에러 처리 확인 `(S)` — `src/lib/public-api/cache.ts` + client.ts 3회 재시도 + null 반환으로 구현됨
- [x] 엣지 케이스: 신축 건물(건축물대장 미등록) 조회 시 부분 데이터 처리 확인 `(S)` — `e2e/autofill-api.spec.ts` (부분 결과 null 허용 테스트)

#### 비즈니스 로직 단위 테스트 (Vitest)

- [x] 공공데이터 API 응답 파싱 함수 테스트 (XML -> JSON 변환, 필드 매핑) `(S)` — `src/test/public-api.test.ts` (18개 테스트 통과)
- [x] 지오코딩 좌표 변환 유틸 테스트 `(S)` — buildCacheKey, isMockMode, Mock 함수 반환값 포함

### 2.2 캐싱 레이어

#### DB & Supabase

- [x] Supabase 마이그레이션: `public_data_cache` 테이블 생성 (api_name, request_key, response_data jsonb, cached_at, expires_at) `(M)` — `00007_create_public_data_cache.sql`
- [x] `src/lib/public-api/cache.ts` — 공공데이터 응답 캐싱 유틸 (Supabase 테이블 기반, TTL 24시간) `(M)`

### 2.3 주소 검색 + 건물 자동 채움 — `F001`

#### API / Server Action

- [x] `src/app/api/property/autofill/route.ts` — 주소 기반 건물 정보 자동 채움 API (건축물대장 + 토지대장 + 공시지가 + 용도지역 통합 조회) `(L)`
- [x] `src/app/api/address/search/route.ts` — 주소 자동완성 API (Naver Geocoding, 환경변수 미설정 시 빈 배열 반환) `(S)`

#### 자동 채움 API 테스트 (Playwright MCP)

- [x] 정상 케이스: 유효한 도로명주소로 요청 시 토지면적/건물면적/층수/용도/준공연도/용적률/건폐율/공시지가 반환 `(M)` — `e2e/autofill-api.spec.ts`
- [x] 에러 케이스: 필수 파라미터(address) 누락 시 400 반환 `(S)` — `e2e/autofill-api.spec.ts`
- [x] 엣지 케이스: 일부 공공 API만 데이터 있는 경우 부분 결과 반환 (null 필드 허용) `(S)` — `e2e/autofill-api.spec.ts`

#### UI 컴포넌트

- [x] `src/features/property/components/AddressSearch.tsx` — 주소 검색 컴포넌트 (도로명주소 API 연동, 자동완성) `(L)` — ⚠️ 실제 경로: `src/components/property/AddressSearch.tsx`
- [x] `src/features/property/components/NaverMapView.tsx` — Naver Map 컴포넌트 (react-naver-maps, 건물 위치 마커, 주변 실거래 마커 옵션) `(L)` — ⚠️ 실제 경로: `src/components/property/NaverMapView.tsx`
- [x] `src/features/property/components/BuildingInfoCard.tsx` — 자동 채움된 건물 정보 표시/수정 카드 `(M)` — ⚠️ 실제 경로: `src/components/property/BuildingInfoCard.tsx`
- [x] `src/features/property/components/NearbyTransactionList.tsx` — 주변 실거래가 참고치 리스트 `(M)` — ⚠️ 실제 경로: `src/components/property/NearbyTransactionList.tsx`

#### UI 테스트 (Playwright MCP)

- [x] 주소 검색 입력 -> 자동완성 목록 표시 -> 선택 -> 건물 정보 자동 채움 확인 `(M)` — `e2e/reference-data.spec.ts` (route 인터셉트 사용)
- [x] Naver Map에 선택한 건물 위치 마커 표시 확인 `(S)` — `e2e/reference-data.spec.ts` (데모 데이터 로드 후 컨테이너 렌더링 확인)
- [x] 자동 채움된 데이터의 수동 수정 가능 여부 확인 `(S)` — `BuildingInfoCard` 수정 모드 구현 (수정/저장/취소 버튼, 섹션별 input 편집), `e2e/reference-data.spec.ts`로 검증
- [x] 주변 실거래가 참고치가 올바르게 표시되는지 확인 `(S)` — `e2e/reference-data.spec.ts` (데모 데이터 로드 후 목록 표시 확인)

### Phase 2 마일스톤

- [x] 마일스톤 1: 9개 공공데이터 API 중 핵심 5개(건축물대장, 토지대장, 공시지가, 실거래가, 지오코딩) 연동 완료 — API 응답 검증
- [x] 마일스톤 2: 주소 검색 -> 건물 정보 자동 채움 + Naver Map 마커 표시 E2E 동작 — `e2e/reference-data.spec.ts`로 검증
- [x] 마일스톤 3: 공공데이터 캐싱 동작 확인 — `src/lib/public-api/cache.ts` getCachedResponse/setCachedResponse(upsert) 구현 완료. TTL 24h, expires_at 조건 검사, 동일 request_key upsert로 캐시 히트 보장

---

## Phase 3: 수익률 계산 엔진

**목표**: Cap Rate, IRR, NPV, DSCR, 현금흐름, 세금 계산 로직 완성  
**기간**: 4주 (Month 3)  
**완료 기준**: 테스트 데이터로 모든 수익률 지표가 정확하게 계산됨, 엑셀 검증표와 1% 이내 오차

### 3.1 계산 엔진 핵심 로직 — `F005`

#### 타입 & 스키마

- [x] `src/features/analysis/types.ts` 확장 — 계산 입력/출력 인터페이스 정의 (`CalculationInput`, `CalculationOutput`, `AnnualCashFlow`, `TaxBreakdown`) `(M)` → `src/types/index.ts`에 구현

#### 비즈니스 로직

- [x] `src/features/analysis/engine/noi.ts` — NOI(순영업소득) 계산 (총임대수입 - 공실손실 - 운영비용) `(M)` → `src/lib/calculations/noi.ts`
- [x] `src/features/analysis/engine/cap-rate.ts` — Cap Rate 계산 (NOI / 매수가) `(S)` → `src/lib/calculations/cap-rate.ts`
- [x] `src/features/analysis/engine/loan.ts` — 대출 상환 스케줄 계산 (원리금균등/원금균등/만기일시, 거치기간 반영) `(L)` → `src/lib/calculations/loan.ts`
- [x] `src/features/analysis/engine/dscr.ts` — DSCR 계산 (NOI / 연간 원리금 상환액) `(S)` → `src/lib/calculations/dscr.ts`
- [x] `src/features/analysis/engine/cash-on-cash.ts` — Cash-on-Cash Return 계산 (세전 현금흐름 / 자기자본) `(S)` → `src/lib/calculations/cash-on-cash.ts`
- [x] `src/features/analysis/engine/cash-flow.ts` — 연도별 현금흐름표 생성 (임대수입 -> 공실손실 -> NOI -> 대출상환 -> 세전 -> 세금 -> 세후) `(L)` → `src/lib/calculations/cash-flow.ts`
- [x] `src/features/analysis/engine/tax.ts` — 세금 계산 (보유세: 재산세+종합부동산세, 임대소득세, 양도소득세) `(XL)` → 3파일로 분리 구현
  - [x] `src/features/analysis/engine/tax/property-tax.ts` — 재산세/종부세 계산 `(M)` → `src/lib/calculations/tax/property-tax.ts`
  - [x] `src/features/analysis/engine/tax/income-tax.ts` — 임대소득세 계산 `(M)` → `src/lib/calculations/tax/income-tax.ts`
  - [x] `src/features/analysis/engine/tax/capital-gains-tax.ts` — 양도소득세 계산 (보유기간별 세율, 장기보유특별공제) `(L)` → `src/lib/calculations/tax/capital-gains-tax.ts`
- [x] `src/features/analysis/engine/irr.ts` — IRR 계산 (Newton-Raphson 또는 이분법) `(M)` → `src/lib/calculations/irr.ts`
- [x] `src/features/analysis/engine/npv.ts` — NPV 계산 (할인율 기반) `(S)` → `src/lib/calculations/npv.ts`
- [x] `src/features/analysis/engine/index.ts` — 통합 계산 함수 `calculateAnalysis(input): CalculationOutput` `(M)` → `src/lib/calculations/index.ts`

#### 비즈니스 로직 단위 테스트 (Vitest) — _핵심: 계산 정확도 검증_

- [x] NOI 계산 테스트 (정상 임대, 부분 공실, 전체 공실) `(S)` → `src/test/calculations/noi.test.ts`
- [x] Cap Rate 계산 테스트 (일반적인 값, 매수가 0 엣지 케이스) `(S)` → `src/test/calculations/simple-metrics.test.ts`
- [x] 대출 상환 스케줄 테스트 — 원리금균등/원금균등/만기일시 각각 엑셀 결과와 비교 `(M)` → `src/test/calculations/loan.test.ts`
- [x] DSCR 계산 테스트 (1.2 이상/미만 경계값) `(S)` → `src/test/calculations/simple-metrics.test.ts`
- [x] Cash-on-Cash Return 테스트 (자기자본 100%/레버리지 케이스) `(S)` → `src/test/calculations/simple-metrics.test.ts`
- [x] 연도별 현금흐름표 테스트 — 5년 보유 시나리오 전체 검증 `(M)` → `src/test/calculations/cash-flow.test.ts`
- [x] 세금 계산 테스트 — 재산세, 임대소득세, 양도소득세 각각 2026년 세율표 기준 검증 `(L)` → `src/test/calculations/tax.test.ts`, `acquisition-tax.test.ts`
- [x] IRR 계산 테스트 (양수 IRR, 음수 IRR, 수렴 실패 케이스) `(M)` → `src/test/calculations/irr.test.ts`
- [x] NPV 계산 테스트 (양수 NPV, 음수 NPV) `(S)` → `src/test/calculations/simple-metrics.test.ts`
- [x] 통합 계산 테스트 — 실제 꼬마빌딩 사례 데이터로 전체 파이프라인 검증 `(M)` → `src/test/calculations/index.test.ts`

### 3.2 계산 결과 저장 — `F005`, `F008`

#### API / Server Action

- [x] `src/features/analysis/actions.ts` — Server Action: `runAnalysis(propertyId)` — 입력 데이터 조회 -> 계산 -> analysis_results 저장 `(M)` → `src/components/analysis/actions.ts`
- [x] `src/features/analysis/actions.ts` — Server Action: `getAnalysisResult(propertyId)` — 저장된 결과 조회 `(S)` → `src/components/analysis/actions.ts`

#### 계산 API 테스트 (Playwright MCP)

- [x] 정상 케이스: 완전한 입력 데이터로 분석 실행 시 모든 지표가 계산되어 저장됨 `(M)`
- [x] 에러 케이스: 필수 입력(임대 데이터) 누락 시 적절한 에러 반환 `(S)`
- [x] 엣지 케이스: 대출 없이(자기자본 100%) 분석 실행 시 DSCR N/A 처리 `(S)`
- [x] 엣지 케이스: 모든 호실 공실일 때 계산 결과 확인 (NOI 음수 가능) `(S)`

### Phase 3 마일스톤

- [x] 마일스톤 1: 모든 수익률 지표 Vitest 단위 테스트 통과 (정확도 1% 이내)
- [x] 마일스톤 2: 실제 꼬마빌딩 사례 3건으로 통합 계산 검증 — 엑셀 수동 계산 결과와 비교
- [x] 마일스톤 3: `runAnalysis` Server Action이 DB 저장까지 정상 동작 — Playwright로 검증

---

## Phase 4: 위저드 입력 UI + 결과 대시보드

**목표**: 4단계 위저드 입력 플로우 + 결과 대시보드 + 매물 목록 페이지 완성  
**기간**: 5주 (Month 4 ~ Month 5 첫째주)  
**완료 기준**: 새 분석 시작 -> 4단계 위저드 입력 -> 분석 실행 -> 결과 대시보드 표시까지 전체 유저 플로우 동작

### 4.1 위저드 상태 관리 — `F012`

#### 타입 & 스키마

- [x] `src/components/wizard/types.ts` — 위저드 상태 타입 정의 (`WizardStep`, `WizardState`, 각 단계별 폼 스키마 Zod) `(M)`

#### 비즈니스 로직

- [x] `src/components/wizard/store.ts` — Zustand 스토어: 위저드 단계 간 데이터 유지, 임시 저장, 단계 이동 제어 `(M)`
- [x] `src/components/wizard/schemas.ts` — Zod 검증 스키마: Step 1~5 각 단계별 입력 검증 `(M)`

#### 비즈니스 로직 단위 테스트 (Vitest)

- [x] 위저드 스토어 상태 전환 테스트 (단계 이동, 데이터 보존, 초기화) `(S)` → `src/test/wizard/store.test.ts`
- [x] Zod 스키마 검증 테스트 (유효/무효 입력 케이스) `(M)` → `src/test/wizard/schemas.test.ts`

### 4.2 위저드 Step 1: 매물 입력 — `F001`, `F009`, `F012`

#### API / Server Action

- [x] `src/components/property/actions.ts` — Server Action: `createProperty(data)`, `updateProperty(id, data)` — 매물 정보 저장/수정 `(M)`

#### UI 컴포넌트

- [x] `src/components/wizard/WizardLayout.tsx` — 위저드 공통 레이아웃 (단계 표시 5/5, 이전/다음 버튼, 진행률 바) `(M)`
- [x] `src/components/wizard/Step1PropertyInput.tsx` — 매물 입력 폼 (AddressSearch + BuildingInfoCard + NaverMapView + 매수 희망가 + 주변 실거래 참고치) `(L)`
- [x] `src/app/(dashboard)/wizard/[propertyId]/step1/page.tsx` — 위저드 Step 1 페이지 `(S)`

### 4.3 위저드 Step 2: 임대 현황 — `F002`, `F009`, `F012`

#### API / Server Action

- [x] `src/components/property/actions.ts` 확장 — Server Action: `saveLeaseUnits(propertyId, units[])`, `getLeaseUnits(propertyId)` `(M)`

#### UI 컴포넌트

- [x] `src/components/wizard/Step2LeaseInput.tsx` — 임대 현황 입력 폼 (동적 행 추가/삭제, 층/호수/면적/월세/보증금/공실, 합산 표시) `(L)`
- [x] `src/components/wizard/LeaseReferencePanel.tsx` — 주변 임대차 실거래가 참고치 패널 `(M)`
- [x] `src/app/(dashboard)/wizard/[propertyId]/step2/page.tsx` — 위저드 Step 2 페이지 `(S)`

### 4.4 위저드 Step 3: 금융 조건 — `F003`, `F012`

#### API / Server Action

- [x] `src/components/property/actions.ts` 확장 — Server Action: `saveFinancingCondition(propertyId, data)`, `getFinancingCondition(propertyId)` `(M)`

#### UI 컴포넌트

- [x] `src/components/wizard/Step3FinancingInput.tsx` — 금융 조건 입력 폼 (자기자본/대출/LTV 상호 계산, 금리, 만기, 거치기간, 상환방식 선택, DSCR 자동 표시) `(L)`
- [x] `src/app/(dashboard)/wizard/[propertyId]/step3/page.tsx` — 위저드 Step 3 페이지 `(S)`

### 4.5 위저드 Step 4: 매각 가정 — `F004`, `F009`, `F012`

#### API / Server Action

- [x] `src/components/property/actions.ts` 확장 — Server Action: `saveSaleAssumption(propertyId, data)`, `getSaleAssumption(propertyId)` `(M)`

#### UI 컴포넌트

- [x] `src/components/wizard/Step4SaleInput.tsx` — 매각 가정 입력 폼 (보유기간 선택, 매각가 가정 3가지 방식, 주변 상승률 참고치, 예상 매각가 자동 계산) `(L)`
- [x] `src/app/(dashboard)/wizard/[propertyId]/step4/page.tsx` — 위저드 Step 4 페이지 `(S)`

### 4.6 위저드 Step 5: 계산 가정값 커스터마이즈 — `F013`

> **목적**: 중개사가 자신의 분석 스타일에 맞게 `CalculationAssumptions` 값을 조정하고, 저장된 템플릿을 불러와 반복 적용할 수 있게 한다.

#### 타입 & 스키마

- [x] `src/components/wizard/types.ts` 확장 — `AssumptionsFormValues` Zod 스키마 (opexRatio, vacancyRate, acquisitionTaxRate 등 `CalculationAssumptions` 전체 필드) `(M)`

#### API / Server Action

- [x] `src/components/property/actions.ts` 확장 — Server Action: `saveAnalysisAssumptions(propertyId, assumptions)` stub `(M)`
- [x] `src/components/analysis/actions.ts` — Server Action: `getAssumptionTemplates()` — Phase 7 전까지 빈 배열 반환 stub `(S)`

#### UI 컴포넌트

- [x] `src/components/wizard/Step5AssumptionsInput.tsx` — 계산 가정값 입력 폼 (운영비율/공실률/취득세율/경비율/할인율 등, 법정 기본값 표시, "기본값으로 초기화" 버튼) `(L)`
- [x] `src/components/wizard/AssumptionTemplateSelector.tsx` — 저장된 템플릿 선택 드롭다운 ("내 템플릿 불러오기", 템플릿 적용 시 폼 자동 채움) `(M)`
- [x] `src/app/(dashboard)/wizard/[propertyId]/step5/page.tsx` — 위저드 Step 5 페이지 `(S)`

#### 비즈니스 로직 단위 테스트 (Vitest)

- [x] 가정값 Zod 스키마 검증 테스트 (범위 초과 값, 음수 방어) `(S)` → `src/test/wizard/schemas.test.ts`
- [x] 기본값 fallback 테스트: assumptions 미입력 시 `calculateAnalysis`가 법정 기본값으로 정상 동작 `(S)` → `src/test/wizard/schemas.test.ts`

#### 위저드 전체 API 테스트 (Playwright MCP)

- [x] 정상 케이스: Step 1~5 순차 데이터 저장 + 각 단계 이전/다음 이동 시 데이터 보존 `(M)` → `e2e/wizard-flow.spec.ts`
- [x] 에러 케이스: 필수 필드 누락 시 다음 단계 이동 차단 + 에러 메시지 표시 `(S)` → `e2e/wizard-flow.spec.ts`
- [x] 엣지 케이스: 위저드 중간에 이탈 후 재진입 시 임시 저장 데이터 복원 `(M)` → `e2e/wizard-flow.spec.ts`
- [x] 엣지 케이스: 대출금액과 LTV% 상호 자동 계산 정확성 확인 `(S)` → `e2e/wizard-flow.spec.ts`
- [x] 정상 케이스: Step 5 가정값 커스터마이즈 후 분석 실행 시 결과에 반영 확인 `(M)` → `e2e/wizard-flow.spec.ts`
- [x] 정상 케이스: 저장된 템플릿 선택 시 Step 5 폼 자동 채움 확인 `(S)` → `e2e/wizard-flow.spec.ts`

### 4.7 결과 대시보드 — `F005`

#### UI 컴포넌트

- [x] `src/components/analysis/SummaryCards.tsx` — 상단 요약 카드 (Cap Rate, Cash-on-Cash, IRR, 월 현금흐름, DSCR) `(M)`
- [x] `src/components/analysis/CashFlowTable.tsx` — 연도별 현금흐름표 `(L)`
- [x] `src/components/analysis/TaxBreakdown.tsx` — 세금 내역 (보유세/임대소득세/양도세) `(M)`
- [x] `src/components/analysis/CashFlowChart.tsx` — 현금흐름 차트 (Recharts 바 차트) `(M)`
- [x] `src/app/(dashboard)/properties/[propertyId]/result/page.tsx` — 결과 대시보드 페이지 `(L)`

#### 결과 대시보드 UI 테스트 (Playwright MCP)

- [x] 정상 케이스: 위저드 Step 5 "분석 실행" 클릭 -> 결과 대시보드에 모든 지표 표시 `(M)` → `e2e/wizard-flow.spec.ts`
- [x] 정상 케이스: 매물 목록에서 기존 분석 클릭 -> 저장된 결과 대시보드 표시 `(S)` → `e2e/result-dashboard.spec.ts`
- [x] 에러 케이스: 분석 실행 실패 시 에러 메시지 + 입력 수정 유도 `(S)` → `e2e/result-dashboard.spec.ts`
- [x] 엣지 케이스: 매우 큰 금액(100억)의 포맷 표시 확인 (억/만원 단위) `(S)` → `e2e/result-dashboard.spec.ts`

### 4.8 매물 목록 페이지 — `F008`

#### API / Server Action

- [x] `src/components/property/actions.ts` 확장 — Server Action: `getProperties()`, `deleteProperty(id)`, `toggleFavorite(id)`, `updateTags(id, tags)` `(M)`

#### UI 컴포넌트

- [x] `src/components/property/PropertyList.tsx` — 매물 목록 (카드형, 핵심 요약 표시: 주소/매수가/Cap Rate/IRR) `(L)`
- [x] `src/components/property/PropertyCard.tsx` — 매물 카드 (즐겨찾기 토글, 태그, 삭제) `(M)`
- [x] `src/app/(dashboard)/properties/page.tsx` — 매물 목록 페이지 ("새 분석 시작" 버튼 포함) `(M)`

#### 매물 목록 UI 테스트 (Playwright MCP)

- [x] 정상 케이스: 저장된 매물 목록 표시 + "새 분석 시작" -> 위저드 진입 `(S)` → `e2e/result-dashboard.spec.ts`
- [x] 정상 케이스: 즐겨찾기 토글, 태그 추가/삭제 동작 확인 `(S)` → `e2e/result-dashboard.spec.ts`
- [x] 에러 케이스: 매물 삭제 확인 다이얼로그 + 삭제 후 목록 갱신 `(S)` → `e2e/result-dashboard.spec.ts`
- [x] 엣지 케이스: 매물 0건일 때 빈 상태 UI 표시 `(S)` → `e2e/result-dashboard.spec.ts`

### Phase 4 마일스톤

- [x] 마일스톤 1: 위저드 5단계 순차 입력 + 임시 저장 동작 — 구현 완료
- [x] 마일스톤 2: "분석 실행" -> 결과 대시보드에 모든 지표 + 현금흐름표 표시 — 구현 완료
- [x] 마일스톤 3: 매물 목록 CRUD + 즐겨찾기/태그 동작 — 구현 완료
- [x] 마일스톤 4: 새 분석 시작 -> 위저드 5단계 -> 결과 대시보드 -> 목록 복귀 전체 유저 플로우 E2E → `e2e/wizard-flow.spec.ts`
- [x] 마일스톤 5: Step 5 가정값 커스터마이즈 후 분석 결과가 달라지는 것 수치로 확인 → `e2e/wizard-flow.spec.ts`

---

## Phase 4.6: 법인 세금 계산 엔진 정확도 개선

**목표**: 2026년 법인세 세율(9/19/21/24%) 적용, 취득세 중과 수정(8.6%), 법인 임대소득 실비용 차감 방식 도입, 비사업용 토지 추가과세·VAT환급·감가상각 누계 반영  
**기간**: 1주  
**상태**: ✅ 완료

### 구현 내용

#### A. 법인세율 교체 (C2)

- [x] `src/lib/calculations/tax/income-tax.ts` — 법인세 구간 2026 세율(9/19/21/24%) 적용
- [x] `src/lib/calculations/tax/capital-gains-tax.ts` — 법인세 구간 2026 세율 동일 적용

#### B. 취득세 중과세율 수정 (C3)

- [x] `src/lib/calculations/tax/acquisition-tax.ts` — 과밀억제권역 일반 취득 8.6%(§13 ②)으로 수정 (기존 12.6%)

#### C. 타입/스키마 확장 (법인 전용 가정값 6개)

- [x] `src/types/index.ts` — `CalculationAssumptions`에 법인 전용 6개 필드 추가
- [x] `src/components/wizard/schemas.ts` — Step5Schema + DEFAULT_ASSUMPTIONS 업데이트

#### D. 계산 함수 시그니처 변경

- [x] `src/lib/calculations/tax/income-tax.ts` — `calculateCorporateRentalTax(noi, interest, depreciation, maintCost)` NOI 실비용 차감 방식
- [x] `src/lib/calculations/tax/capital-gains-tax.ts` — `calculateCorporateTransferTax(gain, { isNonBusinessLand })` 비사업용 토지 §55의2 추가과세

#### E. 계산 엔진 통합 (H1 감가누계 + H2 VAT환급)

- [x] `src/lib/calculations/index.ts` — 법인 전용 변수(이자/감가/유지비) + VAT환급 초기투자 반영 + 감가누계 기반 장부가액 양도차익

#### F. Step5 UI 법인 세금 세부 가정 섹션

- [x] `src/components/wizard/Step5AssumptionsInput.tsx` — 법인 전용 6개 필드 + 자동채움 + 인라인 안내문 + 세무사 검토 권고 배너

#### G. 테스트 업데이트

- [x] `src/test/calculations/acquisition-tax.test.ts` — 8.6% 기준 수치 수정 (258M, 비율 1.87)
- [x] `src/test/calculations/tax.test.ts` — `calculateCorporateRentalTax` 신규 시그니처 케이스, `calculateCorporateTransferTax` 2026 세율 + `isNonBusinessLand` 케이스

### Phase 4.6 마일스톤

- [x] 마일스톤 1: 2026 법인세율(9/19/21/24%) 적용 및 기존 테스트 통과
- [x] 마일스톤 2: 법인 과밀억제권역 취득세 8.6% 적용 수치 확인
- [x] 마일스톤 3: Step5 법인 세금 세부 가정 UI + 자동채움 + 안내 배너 표시
- [x] 마일스톤 4: 감가상각 누계 반영 양도차익, VAT환급 초기투자 반영 확인
- [x] 마일스톤 5: 단위 테스트 110개 전체 통과, tsc/lint 오류 0개

---

## Phase 4.5: 법인/개인 소유자 유형 분기 분석

**목표**: 위저드 초입(Step0)에서 법인/개인을 선택하게 하고, 선택에 따라 계산 엔진 세금 로직(취득세 중과, 법인세)을 분기한다.  
**기간**: 1주  
**상태**: ✅ 완료

### 배경

기존 계산 엔진은 개인 명의 세법(취득세 4.6%, 양도소득세, 개인 임대소득세)만 구현되어 있었다.
법인 명의 거래 시 세금 체계가 완전히 달라 IRR 기준 연 1.5~2%p 이상 차이가 발생할 수 있어 분석 신뢰성에 직결된다.

### 구현 내용

#### A. Step0 UI + 위자드 흐름 수정

- [x] `src/app/(dashboard)/wizard/new/step0/page.tsx` — 신규 위저드 Step0 페이지 추가
- [x] `src/app/(dashboard)/wizard/[propertyId]/step0/page.tsx` — 재진입 Step0 페이지 추가
- [x] `src/components/wizard/Step0EntityTypeInput.tsx` — 개인/법인 카드 선택 UI (세금 요약 포함)
- [x] `src/components/wizard/StepIndicator.tsx` — 6단계로 확장 (Step0 추가)
- [x] `src/components/wizard/types.ts` — WizardStep 0~5, Step0FormValues, step0Data 추가
- [x] `src/components/wizard/schemas.ts` — Step0Schema 추가
- [x] `src/components/wizard/store.ts` — step0Data, setStep0Data 추가
- [x] `src/app/(dashboard)/wizard/new/page.tsx` — redirect to step0
- [x] `src/components/wizard/Step1PropertyInput.tsx` — onPrev(→ step0), owner_type 전달

#### B. DB + 타입

- [x] `supabase/migrations/00013_add_owner_type_to_properties.sql` — owner_type 컬럼 추가
- [x] `src/types/supabase.ts` — owner_type 타입 반영
- [x] `src/types/index.ts` — Property 타입에 owner_type 추가
- [x] `src/components/property/actions.ts` — createProperty/runAnalysis에 owner_type 반영

#### C. 계산 엔진 법인 세금 로직

- [x] `src/lib/calculations/tax/acquisition-tax.ts` — 법인 과밀억제권역 중과세(12.6%) 옵션
- [x] `src/lib/calculations/tax/income-tax.ts` — calculateCorporateRentalTax() 추가 (법인세 10~25%)
- [x] `src/lib/calculations/tax/capital-gains-tax.ts` — calculateCorporateTransferTax() 추가 (장특공제 없음)
- [x] `src/lib/calculations/index.ts` — ownerType에 따라 세금 함수 분기

#### D. Step5 정리

- [x] `src/components/wizard/Step5AssumptionsInput.tsx` — ownerType 라디오 → 읽기 전용 표시

#### E. 테스트

- [x] `src/test/calculations/acquisition-tax.test.ts` — 법인 임대/사업용 케이스 추가
- [x] `src/test/calculations/tax.test.ts` — calculateCorporateRentalTax, calculateCorporateTransferTax 단위 테스트

### Phase 4.5 마일스톤

- [x] 마일스톤 1: Step0 법인/개인 선택 → Step1 진입 플로우 동작 확인
- [x] 마일스톤 2: 법인 선택 시 임대소득세가 법인세 기준으로 계산되는 것 수치 확인
- [x] 마일스톤 3: 법인 선택 시 양도세가 법인세 기준(장특공제 없음)으로 계산되는 것 수치 확인
- [x] 마일스톤 4: 단위 테스트 106개 전체 통과

---

## Phase 5: 시나리오 비교 + PDF 출력

**목표**: 시나리오 비교 실시간 계산, PDF 보고서 생성 (베타 기간 모든 기능 무료 개방)  
**기간**: 4주 (Month 5)  
**완료 기준**: 시나리오 슬라이더 조정 시 실시간 비교, 클린 PDF 다운로드 (로고/연락처 포함)

### 5.1 시나리오 비교 — `F006`

#### 타입 & 스키마

- [x] `src/types/index.ts` — `ScenarioResult`, `PDFReportData` 타입 추가 `(S)` — ⚠️ 실제 경로: `src/types/index.ts` (features 구조 미사용)
- [x] `src/lib/calculations/scenario.ts` — `SCENARIO_SLIDER_DEFAULTS`, `SCENARIO_SLIDER_RANGES` 상수 포함 `(S)`

#### 비즈니스 로직

- [x] `src/lib/calculations/scenario.ts` — `generateScenarios()` 함수: 기준 입력 + delta → 비관/기준/낙관 3개 결과 동시 계산 `(M)` — ⚠️ 실제 경로: `src/lib/calculations/scenario.ts`

#### 비즈니스 로직 단위 테스트 (Vitest)

- [x] 시나리오 계산 테스트: 금리 +1%p 시 IRR 변화, 공실률 5% 시 현금흐름 변화 — `src/test/calculations/scenario.test.ts` (11개 테스트 통과) `(M)`
- [x] 슬라이더 경계값 테스트: delta=0 시 bear/base/bull 모두 동일 수치 반환 확인 `(S)`

#### UI 컴포넌트

- [x] `src/components/analysis/ScenarioSliders.tsx` — 금리/공실률/임대료 슬라이더 3개 (debounce 300ms) `(M)`
- [x] `src/components/analysis/ScenarioComparison.tsx` — 비관/기준/낙관 3열 비교 카드 (IRR Hero + Cap Rate/CoC/월현금/NPV/DSCR) `(L)`
- [x] `src/components/analysis/ScenarioChart.tsx` — Recharts 그룹 바 차트 (Cap Rate/IRR/CoC 3개 지표 비교) `(M)`
- [x] `src/components/analysis/ScenarioView.tsx` — 클라이언트 인터랙션 래퍼 컴포넌트 `(S)`
- [x] `src/app/(dashboard)/properties/[propertyId]/scenarios/page.tsx` — 시나리오 비교 페이지 `(M)`
- [x] `src/app/(dashboard)/properties/[propertyId]/layout.tsx` — "시나리오 비교" 탭 링크 추가 `(S)`
- [x] `src/app/(dashboard)/properties/[propertyId]/result/page.tsx` — "시나리오 비교" 링크 + PDF 다운로드 버튼 추가 `(S)`

#### 시나리오 비교 테스트 (Playwright MCP)

- [x] 정상 케이스: 슬라이더 조정 시 3개 시나리오 지표가 실시간 갱신 `(M)` — 금리 ±1%p→±2%p 변경 시 Bear IRR 18.21%→17.45%, Bull IRR 22.88%→23.59% 갱신 확인
- [x] 정상 케이스: 결과 대시보드 -> "시나리오 비교" -> 비교 페이지 -> "돌아가기" 네비게이션 `(S)` — 탭 링크 및 결과 페이지 내 버튼 양방향 이동 확인
- [x] 엣지 케이스: 금리 최대(+3%p) + 공실률 최대(20%) 극단 시나리오에서 음수 현금흐름 표시 `(S)` — Bear 월 현금흐름 -390만원(음수) 빨간색 표시 확인
- [x] 엣지 케이스: 슬라이더 빠른 연속 조작 시 debounce 처리 확인 `(S)` — 50ms 간격 5회 연속 조작 시 최종값에서만 onChange 발화(300ms debounce) 동작 확인

### 5.2 PDF 출력 — `F007`

#### 타입 & 스키마

- [x] `PDFReportData` 타입 — `src/types/index.ts`에 추가 `(S)`

#### 비즈니스 로직

- [x] `src/components/pdf/SummaryPage.tsx` — @react-pdf/renderer 1페이지 요약 (건물 기본정보 + KPI 5개 + 현금흐름 미리보기) `(L)`
- [x] `src/components/pdf/DetailPages.tsx` — 임대 현황 + 금융 조건 + 매각 가정 + 연도별 현금흐름 전체 + 세금 내역 `(L)`
- [x] `src/components/pdf/BrandingHeader.tsx` — 사용자 로고/연락처 + BuildingBrief 워터마크 헤더 `(S)`
- [x] `src/components/pdf/AnalysisReportDocument.tsx` — Document 루트 컴포넌트 `(S)`
- [x] `src/lib/pdf/generate.ts` — `generateAnalysisPDF()` (Noto Sans KR 한글 폰트 등록 포함) `(M)`

#### API / Server Action

- [x] `src/app/api/pdf/generate/route.ts` — GET `/api/pdf/generate?propertyId=xxx` → PDF blob 반환 `(M)`

#### PDF API 테스트 (Playwright MCP)

- [ ] 정상 케이스: 유효한 propertyId로 PDF 생성 요청 시 클린 PDF 파일 다운로드 `(M)`
- [ ] 정상 케이스: 사용자 로고/연락처가 PDF 헤더에 포함되는지 확인 `(S)`
- [ ] 에러 케이스: 분석 결과 없는 propertyId로 요청 시 404 반환 `(S)`
- [ ] 엣지 케이스: 10개 호실 이상 대형 건물의 PDF 생성 시 레이아웃 확인 `(S)`

#### UI 컴포넌트

- [x] `src/components/pdf/PDFDownloadButton.tsx` — PDF 다운로드 버튼 (로딩 스피너, blob 다운로드) `(M)`

### 5.3 가정값 템플릿 관리 페이지 — `F014`

> **목적**: 중개사가 자주 사용하는 계산 가정값을 명명된 템플릿으로 저장하고, 새 분석 시 위저드 Step 5에서 불러와 반복 적용한다.

#### 타입 & 스키마

- [x] `AssumptionTemplate` 타입 — `src/components/wizard/types.ts` (Phase 4 구현 완료) `(S)`

#### 비즈니스 로직

- [x] `useAssumptionTemplateStore` — `src/components/wizard/store.ts` (localStorage persist, Phase 4 구현 완료) `(S)`

#### API / Server Action

- [x] localStorage 기반 CRUD — `useAssumptionTemplateStore`의 `saveTemplate`, `deleteTemplate`, `applyTemplate` (Phase 5 방침: localStorage 우선)

#### UI 컴포넌트

- [x] `src/components/wizard/TemplateList.tsx` — 저장된 템플릿 목록 (이름/요약/날짜, 삭제) `(M)`
- [x] `TemplateSaveDialog` — `src/components/wizard/Step5AssumptionsInput.tsx` 내 통합 구현 (Phase 4 완료) `(S)`
- [x] `src/app/(dashboard)/templates/page.tsx` — 템플릿 관리 페이지 `(M)`
- [x] `src/components/shared/Header.tsx` — "템플릿" 내비게이션 링크 추가 `(S)`

#### 템플릿 테스트 (Playwright MCP)

- [ ] 정상 케이스: 가정값 입력 후 "템플릿 저장" -> 템플릿 목록에 나타남 확인 `(S)`
- [ ] 정상 케이스: 템플릿 선택 -> 위저드 Step 5 가정값 자동 채움 확인 `(M)`
- [ ] 에러 케이스: 동일 이름 템플릿 저장 시 경고 메시지 `(S)`
- [ ] 엣지 케이스: 템플릿 삭제 후 해당 템플릿으로 저장된 기존 분석 결과는 영향 없음 확인 `(S)`

### Phase 5 마일스톤

- [x] 마일스톤 1: 시나리오 슬라이더 3개 조정 시 3개 시나리오 실시간 비교 — 구현 완료 (Playwright E2E는 별도 진행)
- [x] 마일스톤 2: 클린 PDF 다운로드 (로고/연락처 포함) 동작 — API Route + PDFDownloadButton 구현 완료
- [x] 마일스톤 3: 가정값 템플릿 저장 -> 다음 분석에서 불러오기 전체 플로우 — localStorage 기반 구현 완료

---

## Phase 6: 통합 테스트 + 무료 베타 출시 + 개선

**목표**: 전체 유저 플로우 E2E 테스트, 성능 최적화, 무료 베타 출시 (모든 기능 제한 없이 개방)  
**기간**: 4주 (Month 6)  
**완료 기준**: 전체 유저 플로우 안정적 동작, Lighthouse 성능 80점 이상, 무료 베타 배포 완료

### 6.1 전체 E2E 테스트

#### 통합 테스트 (Playwright MCP)

- [ ] E2E 시나리오 1: 회원가입 -> 새 분석 -> 위저드 4단계 -> 결과 대시보드 -> 시나리오 비교 -> PDF 다운로드 -> 매물 목록 `(L)`
- [ ] E2E 시나리오 2: 로그인 -> 기존 매물 클릭 -> 결과 재확인 -> 입력 수정 -> 재분석 `(M)`
- [ ] E2E 시나리오 3: Google OAuth 로그인 -> 전체 플로우 동작 확인 `(M)`
- [ ] 크로스 브라우저 테스트: Chrome, Safari, Firefox 주요 기능 동작 확인 `(L)`

### 6.2 성능 최적화

- [ ] 공공데이터 API 호출 병렬화 (건축물대장 + 토지대장 + 공시지가 동시 호출) `(M)`
- [ ] 계산 엔진 성능 최적화 — 시나리오 비교 슬라이더 debounce + Web Worker 검토 `(M)`
- [ ] Next.js 이미지 최적화, 폰트 최적화, 코드 스플리팅 점검 `(M)`
- [ ] Naver Map lazy loading + dynamic import `(S)`
- [ ] Lighthouse 성능 감사 + 80점 미만 항목 개선 `(M)`

### 6.3 UX 개선 및 마감

- [ ] 반응형 디자인 점검 (태블릿/모바일 레이아웃) `(L)`
- [ ] 로딩 스켈레톤 UI 추가 (매물 목록, 결과 대시보드, 지도 로딩) `(M)`
- [ ] 에러 바운더리 + 사용자 친화적 에러 페이지 `(M)`
- [ ] 입력 도움말/툴팁 추가 (DSCR 설명, 세금 계산 기준 등) `(M)`
- [ ] SEO 메타데이터 설정 (랜딩 페이지, OG 이미지) `(S)`
- [ ] 404/500 에러 페이지 `(S)`

### 6.4 배포 준비

- [ ] Vercel 프로덕션 배포 설정 (환경변수, 도메인) `(M)`
- [ ] Supabase 프로덕션 프로젝트 설정 + 마이그레이션 적용 `(M)`
- [ ] GitHub Actions 배포 파이프라인 완성 (lint -> typecheck -> test -> deploy) `(M)`
- [ ] 에러 모니터링 설정 (Sentry 또는 Vercel Analytics) `(M)`
- [ ] 시드 데이터 준비 (데모용 샘플 매물 2~3건) `(S)`

### Phase 6 마일스톤

- [ ] 마일스톤 1: 전체 E2E 시나리오 3개 모두 통과 — Playwright MCP로 검증
- [ ] 마일스톤 2: Lighthouse 성능 80점 이상, 접근성 90점 이상
- [ ] 마일스톤 3: Vercel 프로덕션 배포 + 커스텀 도메인 연결 완료
- [ ] 마일스톤 4: 무료 베타 사용자 초대 및 피드백 수집 시작

---

## Phase 7: 구독 결제 연동 + 유료 전환 (베타 이후)

**목표**: 베타 피드백 반영 후 토스페이먼츠 구독 결제 연동, 티어별 접근 제어 구현  
**기간**: 4주 (베타 종료 후)  
**전제 조건**: 사업자등록 완료, 토스페이먼츠 계약 체결, 베타 사용자 피드백 분석 완료  
**완료 기준**: 무료/Pro/Team 티어 분리, 토스페이먼츠 결제 플로우 완성, 워터마크 PDF 분기

### 7.1 사업자 준비 (비개발)

- [ ] 사업자등록 완료
- [ ] 토스페이먼츠 프로덕션 계약 체결 + API 키 발급
- [ ] 통신판매업 신고 (필요 시)
- [ ] 개인정보 처리방침 / 이용약관 작성

### 7.2 DB 스키마 확장 — `F011`, `F015`

#### 타입 & 스키마

- [ ] `src/features/subscription/types.ts` — `Subscription` 타입 정의 (status enum: `active` | `cancelled` | `expired`, tier enum) `(S)`
- [ ] `src/features/subscription/types.ts` 확장 — 토스페이먼츠 결제 관련 타입 (`TossPaymentResult`, `BillingInfo`) `(S)`
- [ ] `src/features/template/types.ts` 확장 — `AssumptionTemplate` DB Row 타입 (Supabase gen types 반영) `(S)`

#### DB & Supabase

- [ ] Supabase 마이그레이션: `subscriptions` 테이블 생성 (user_id FK, tier, status, toss_billing_key, current_period_start/end) `(M)`
- [ ] `users` 테이블에 `subscription_tier`, `monthly_analysis_count` 컬럼 활성화 `(S)`
- [ ] `subscriptions` 테이블 RLS 정책 설정 `(S)`
- [ ] Supabase 마이그레이션: `assumption_templates` 테이블 생성 `(M)`
  ```sql
  -- user_id FK, name(text), description(text), assumptions(jsonb), created_at, updated_at
  -- RLS: 사용자는 자신의 템플릿만 CRUD 가능
  ```
- [ ] Supabase 마이그레이션: `analysis_results` 테이블에 `assumptions_snapshot` JSONB 컬럼 추가 `(M)`
  ```sql
  -- 분석 실행 시점의 CalculationAssumptions를 불변(immutable) 스냅샷으로 저장
  -- 템플릿을 나중에 수정하거나 삭제해도 과거 분석 결과는 영향 없음
  -- template_id FK(nullable): 어떤 템플릿을 기반으로 계산했는지 추적용
  ```
- [ ] `assumption_templates` 테이블 RLS 정책 설정 `(S)`
- [ ] `supabase gen types typescript` 재실행 `(S)`

### 7.2.1 가정값 템플릿 시스템 서버 전환 — `F015`

> **목적**: Phase 5에서 로컬스토리지로 임시 구현한 템플릿 시스템을 Supabase DB로 전환하여 영속성과 멀티디바이스 접근을 확보한다.

#### API / Server Action

- [ ] `src/features/template/actions.ts` 재작성 — Server Actions: Supabase 기반 `createTemplate`, `updateTemplate`, `deleteTemplate`, `listTemplates` `(M)`
- [ ] `src/features/analysis/actions.ts` 수정 — 분석 실행 시 `assumptions_snapshot` 저장 로직 추가 `(M)`
  > `calculateAnalysis(input)` 호출 후 `assumptions` 값을 `analysis_results.assumptions_snapshot`에 함께 저장

#### 비즈니스 로직 단위 테스트 (Vitest)

- [ ] 스냅샷 불변성 테스트: 템플릿 삭제 후 과거 분석 결과의 `assumptions_snapshot` 값이 보존되는지 확인 `(M)`
- [ ] 템플릿 CRUD 테스트 (Supabase mock 또는 로컬 Supabase) `(M)`

#### 통합 테스트 (Playwright MCP)

- [ ] 정상 케이스: 템플릿 저장 -> 새 분석 -> 템플릿 불러오기 -> 분석 실행 -> DB 스냅샷 저장 확인 `(M)`
- [ ] 정상 케이스: 템플릿 수정 후 과거 분석 결과를 조회해도 수정 전 가정값이 표시됨 확인 `(M)`

### 7.3 결제 시스템 — `F011`

#### API / Server Action

- [ ] `src/lib/toss-payments/client.ts` — 토스페이먼츠 API 클라이언트 (빌링키 발급, 정기 결제, 해지) `(M)`
- [ ] `src/app/api/subscription/billing/route.ts` — 토스페이먼츠 빌링키 발급 API `(L)`
- [ ] `src/app/api/subscription/webhook/route.ts` — 토스페이먼츠 웹훅 수신 (결제 성공/실패/해지 처리) `(L)`
- [ ] `src/features/subscription/actions.ts` — Server Action: `getSubscription()`, `cancelSubscription()`, `checkAnalysisQuota()` (무료 티어 월 3건 제한) `(M)`

#### 결제 API 테스트 (Playwright MCP)

- [ ] 정상 케이스: 토스페이먼츠 테스트 환경에서 빌링키 발급 -> 정기 결제 등록 `(M)`
- [ ] 정상 케이스: 구독 해지 요청 -> 상태 변경(active -> cancelled) + 구독 종료일까지 서비스 유지 `(S)`
- [ ] 에러 케이스: 결제 실패 시 에러 메시지 + 재시도 유도 `(S)`
- [ ] 엣지 케이스: 무료 티어 월 3건 초과 시 분석 실행 차단 + 업그레이드 유도 `(S)`

### 7.4 티어별 접근 제어

#### 비즈니스 로직

- [ ] `src/shared/hooks/useSubscription.ts` — 구독 상태 확인 훅 (TanStack Query) `(S)`
- [ ] `src/shared/components/UpgradePrompt.tsx` — 업그레이드 유도 UI (무료 티어 제한 도달 시) `(S)`
- [ ] `src/middleware.ts` 확장 — 분석 실행 시 quota 체크, PDF 다운로드 시 티어 체크 `(M)`

### 7.5 PDF 티어 분기

#### 비즈니스 로직

- [ ] `src/features/pdf/templates/Watermark.tsx` — 워터마크 레이어 (무료 티어용 "BuildingBrief" 워터마크) `(S)`
- [ ] `src/features/pdf/generate.ts` 수정 — 티어에 따라 워터마크/브랜딩 분기 `(M)`

#### PDF 티어 테스트 (Playwright MCP)

- [ ] 정상 케이스: 무료 티어 -> 워터마크 포함 PDF, Pro 티어 -> 클린 PDF 확인 `(M)`

### 7.6 결제 UI

#### UI 컴포넌트

- [ ] `src/features/subscription/components/PricingTable.tsx` — 티어별 기능 비교표 (무료/Pro 49,000원/Team 99,000원) `(M)`
- [ ] `src/features/subscription/components/PaymentForm.tsx` — 토스페이먼츠 결제 위젯 연동 `(L)`
- [ ] `src/features/subscription/components/SubscriptionStatus.tsx` — 현재 구독 상태 + 잔여 분석 건수 표시 `(M)`
- [ ] `src/app/(dashboard)/subscription/page.tsx` — 결제/구독 관리 페이지 `(M)`
- [ ] 랜딩 페이지 업데이트 — "무료 베타 참여" → 가격 정책 표 + "Pro 시작하기" CTA `(M)`

#### 결제 UI 테스트 (Playwright MCP)

- [ ] 정상 케이스: 가격표 표시 + 티어 선택 -> 결제 위젯 노출 확인 `(S)`
- [ ] 정상 케이스: 구독 상태 변경 시 UI 즉시 반영 (free -> pro) `(S)`
- [ ] 에러 케이스: 결제 위젯 로드 실패 시 안내 메시지 표시 `(S)`

### 7.7 결제 E2E 테스트

#### 통합 테스트 (Playwright MCP)

- [ ] E2E 시나리오: 무료 티어 사용자 -> 월 3건 소진 -> 업그레이드 유도 -> 결제 -> Pro 기능 사용 `(M)`

### Phase 7 마일스톤

- [ ] 마일스톤 1: 토스페이먼츠 테스트 환경 결제 플로우 완성 — Playwright MCP로 검증
- [ ] 마일스톤 2: 무료 티어 월 3건 제한 + 업그레이드 유도 동작 — Playwright MCP로 검증
- [ ] 마일스톤 3: PDF 워터마크/클린 티어별 분기 — Playwright MCP로 검증
- [ ] 마일스톤 4: 프로덕션 결제 라이브 오픈

---

## 기술 부채 & 리스크

### 알려진 리스크

| 리스크                             | 심각도 | 완화 전략                                                                   |
| ---------------------------------- | ------ | --------------------------------------------------------------------------- |
| 공공데이터 API 불안정/느린 응답    | High   | 캐싱 레이어(24시간 TTL) + 타임아웃(10초) + 부분 결과 허용                   |
| 공공데이터 API 일일 호출 한도 초과 | High   | 적극적 캐싱 + 동일 주소 중복 호출 방지 + 한도 도달 시 안내 메시지           |
| 세금 계산 정확도                   | High   | 2026년 세율표 기준 구현 + 면책 조항 표시("참고용, 전문가 상담 권장")        |
| IRR 계산 수렴 실패                 | Medium | Newton-Raphson + 이분법 폴백, 수렴 실패 시 "계산 불가" 표시                 |
| 토스페이먼츠 연동 복잡도           | Medium | 베타 이후(Phase 7)로 연기하여 사업자 준비 시간 확보 + 테스트 환경 먼저 완성 |
| Naver Maps API 비용                | Low    | 무료 한도 모니터링 + 지도 lazy loading으로 불필요한 로드 방지               |
| Next.js 16 Breaking Changes        | Medium | `node_modules/next/dist/docs/` 가이드 참조 + 문제 발생 시 즉시 대응         |

### 기술 부채 항목

- 공공데이터 캐싱을 Supabase 테이블로 구현하나, 트래픽 증가 시 Redis 전환 필요
- 세금 계산 로직이 하드코딩된 세율표 기반 — 세법 변경 시 코드 수정 필요 (향후 설정 테이블 분리)
- PDF 생성을 서버 사이드에서 처리하나, 대량 요청 시 서버 부하 — 향후 Edge Function 또는 별도 워커 검토
- Team 티어 기능(매물 공유, 고객 관리)은 MVP 이후 별도 Phase로 기획 필요
- 시나리오 비교가 클라이언트 사이드 계산이나, 복잡한 시나리오 시 Web Worker 필요할 수 있음

---

## 의존성 & 전제조건

### 외부 의존성

| 서비스                     | 용도                      | 등록/발급 필요                            |
| -------------------------- | ------------------------- | ----------------------------------------- |
| data.go.kr 공공데이터 포털 | 9개 부동산 관련 API       | API 활용 신청 (승인 1~3일)                |
| Naver Cloud Platform       | Naver Maps API + 지오코딩 | API 키 발급                               |
| 토스페이먼츠               | 구독 결제 (Phase 7)       | 사업자등록 후 테스트/프로덕션 API 키 발급 |
| Supabase                   | DB + Auth + Storage       | 프로젝트 생성                             |
| Google Cloud Console       | Google OAuth Provider     | OAuth 클라이언트 ID/Secret                |
| Vercel                     | 배포                      | 프로젝트 연결                             |

### Phase 간 의존성

```
Phase 1 ─── DB 스키마 + 인증 ─── 모든 후속 Phase의 기반
  │
  ▼
Phase 2 ─── 공공데이터 파이프라인 ─── Phase 4 위저드 자동 채움의 전제
  │
  ▼
Phase 3 ─── 계산 엔진 ─── Phase 4 결과 대시보드, Phase 5 시나리오 비교의 전제
  │
  ▼
Phase 4 ─── 위저드 + 대시보드 ─── Phase 5 시나리오/PDF의 전제 (데이터 입력 경로)
  │
  ▼
Phase 5 ─── 시나리오 + PDF ─── Phase 6 통합 테스트 대상
  │
  ▼
Phase 6 ─── 통합 + 무료 베타 출시 ─── 모든 핵심 기능 완성 후
  │
  ▼ (베타 피드백 수집 + 사업자 준비)
  │
Phase 7 ─── 구독 결제 + 유료 전환 ─── 사업자등록 완료 후
```

---

## 기능 ID 매핑 요약

| 기능 ID | 기능명                      | Phase               |
| ------- | --------------------------- | ------------------- |
| F001    | 주소 검색 및 건물 자동 채움 | Phase 2, 4          |
| F002    | 임대 현황 입력              | Phase 4             |
| F003    | 금융 조건 입력              | Phase 4             |
| F004    | 매각 가정 입력              | Phase 4             |
| F005    | 수익률 계산 엔진            | Phase 3, 4          |
| F006    | 시나리오 비교               | Phase 5             |
| F007    | PDF 출력                    | Phase 5             |
| F008    | 매물 저장 및 관리           | Phase 1(DB), 4(UI)  |
| F009    | 참고 데이터 조회            | Phase 2, 4          |
| F010    | 기본 인증                   | Phase 1             |
| F011    | 구독 결제                   | Phase 7 (베타 이후) |
| F012    | 분석 위저드 흐름 제어       | Phase 4             |

---

## 복잡도 기준

| 레이블           | 예상 공수  | 예시                                                    |
| ---------------- | ---------- | ------------------------------------------------------- |
| S (Small)        | 0.5일 이하 | 타입 정의, 단순 페이지 라우트, 환경변수 설정            |
| M (Medium)       | 1-2일      | API 클라이언트 1개, Server Action, 중간 복잡도 컴포넌트 |
| L (Large)        | 3-5일      | 복잡한 폼 UI, 다수 API 통합, 차트 컴포넌트              |
| XL (Extra Large) | 1주 이상   | 세금 계산 엔진 전체 — 반드시 서브태스크로 분할          |
