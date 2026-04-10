# BuildingBrief Development Guidelines

## Project Overview

- **서비스**: 꼬마빌딩(50~100억 이하) 중개사/자산관리 전문가용 수익률 계산 자동화 + 고객 제안용 PDF 생성 SaaS
- **핵심 계산 지표**: Cap Rate, Cash-on-Cash Return, IRR, NPV, DSCR, 월 현금흐름, 보유세/임대소득세/양도세
- **구독 티어**: free(월 3건) / pro(49,000원) / team(99,000원)
- **현재 상태**: Next.js 16 보일러플레이트 단계 — 기능 구현 없음, 라우트/컴포넌트/라이브러리 모두 추가 필요

---

## Project Architecture

### 디렉터리 구조

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx           # F010 로그인
│   │   └── signup/page.tsx          # F010 회원가입
│   ├── (dashboard)/
│   │   ├── properties/page.tsx      # F008 매물 목록 (로그인 후 홈)
│   │   ├── analyze/
│   │   │   ├── step1/page.tsx       # F001,F009 매물 입력
│   │   │   ├── step2/page.tsx       # F002,F009 임대 현황
│   │   │   ├── step3/page.tsx       # F003 금융 조건
│   │   │   └── step4/page.tsx       # F004,F009 매각 가정
│   │   ├── results/[propertyId]/page.tsx    # F005,F007 결과 대시보드
│   │   ├── scenarios/[propertyId]/page.tsx  # F006 시나리오 비교
│   │   └── subscription/page.tsx    # F011 결제
│   ├── api/
│   │   ├── address/route.ts         # 도로명주소 API 프록시
│   │   ├── building-data/route.ts   # 건축물대장/토지대장/공시지가 API 프록시
│   │   ├── pdf/[propertyId]/route.ts # PDF 생성
│   │   └── payments/
│   │       ├── confirm/route.ts     # 토스페이먼츠 결제 확인
│   │       └── webhook/route.ts     # 토스페이먼츠 웹훅
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                          # shadcn/ui 컴포넌트
│   ├── auth/                        # 로그인/회원가입 폼
│   ├── wizard/                      # 위저드 단계별 폼 컴포넌트
│   ├── results/                     # 결과 대시보드 컴포넌트
│   ├── pdf/                         # @react-pdf/renderer PDF 템플릿
│   └── maps/                        # Naver Maps 관련 컴포넌트 (client only)
├── lib/
│   ├── calculations/
│   │   ├── capRate.ts
│   │   ├── cashFlow.ts
│   │   ├── irr.ts                   # Newton-Raphson 또는 이분법
│   │   ├── npv.ts
│   │   ├── dscr.ts
│   │   ├── taxes.ts                 # 보유세/임대소득세/양도세
│   │   └── index.ts                 # 모든 계산 함수 barrel export
│   ├── supabase/
│   │   ├── client.ts                # 브라우저용
│   │   └── server.ts                # 서버용 (SSR/Server Action/API Route)
│   └── utils.ts
├── store/
│   └── wizardStore.ts               # Zustand — 위저드 4단계 상태 통합 관리
├── hooks/
│   ├── useWizard.ts                 # 위저드 단계 이동 로직
│   └── useCalculations.ts           # 계산 결과 파생 훅
└── types/
    ├── index.ts                     # 전역 타입
    └── supabase.ts                  # supabase gen types 자동 생성
```

---

## Supabase 데이터 모델

### 테이블 목록 (모두 RLS 필수)

| 테이블                 | RLS 조건                                                                | 비고                                          |
| ---------------------- | ----------------------------------------------------------------------- | --------------------------------------------- |
| `profiles`             | `id = auth.uid()`                                                       | Supabase Auth users 기반, trigger로 자동 생성 |
| `properties`           | `user_id = auth.uid()`                                                  | 매물 정보                                     |
| `lease_units`          | `property_id in (select id from properties where user_id = auth.uid())` | 임대 호실                                     |
| `financing_conditions` | 위와 동일 패턴                                                          | 금융 조건                                     |
| `sale_assumptions`     | 위와 동일 패턴                                                          | 매각 가정                                     |
| `analysis_results`     | 위와 동일 패턴                                                          | 계산 결과 캐시                                |
| `subscriptions`        | `user_id = auth.uid()`                                                  | 구독 정보                                     |

### 파일 동시 수정 규칙

- **Supabase 테이블/컬럼 변경** → 반드시 `pnpm supabase gen types typescript --project-id <id> > src/types/supabase.ts` 실행
- **새 테이블 추가** → RLS 정책 migration 파일도 반드시 함께 작성

---

## 계산 엔진 규칙

- 모든 계산 함수는 `src/lib/calculations/` 에 **순수 함수**로 구현 — UI 컴포넌트 내부 계산 로직 작성 금지
- 금액 계산은 **정수(원) 기준**으로 수행 후 표시 시 포맷 변환 (부동소수점 오차 방지)
- IRR 계산: Newton-Raphson 또는 이분법 구현, 수렴 실패 시 `undefined` 반환
- **계산 함수 수정 시** → `src/app/(dashboard)/scenarios/[propertyId]/page.tsx` 시나리오 비교 로직도 반드시 함께 업데이트

### 시나리오 비교 변수 범위

| 변수   | 범위                  |
| ------ | --------------------- |
| 금리   | 기준 대비 -2%p ~ +3%p |
| 공실률 | 0% ~ 20%              |
| 임대료 | 기준 대비 -20% ~ +20% |

---

## 위저드 상태 관리 규칙

- **Zustand store** (`src/store/wizardStore.ts`): 4단계 입력 데이터 통합 관리
- 단계 이동 전 **Zod 스키마 유효성 검증** 필수 — 검증 실패 시 다음 단계 진입 불가
- 위저드 데이터는 로컬 Zustand + Supabase draft 저장 병행 (새로고침 복원 대응)
- **위저드 스텝 추가/제거 시** 동시 수정 대상:
  1. `src/store/wizardStore.ts` — 상태 필드
  2. 해당 `src/app/(dashboard)/analyze/stepN/page.tsx` — 라우트
  3. 위저드 진행 표시 컴포넌트 (step indicator)

---

## 외부 API 규칙

### Naver Maps API

- **클라이언트 컴포넌트에서만 사용** (`'use client'` 필수)
- 파일 위치: `src/components/maps/`
- 건물 위치 마커, 주변 실거래 마커 모두 이 컴포넌트에서 처리

### 도로명주소 API / 공공데이터 API (건축물대장, 토지대장, 공시지가)

- **반드시 서버 API Route에서 호출** — 클라이언트에서 직접 호출 금지 (API 키 노출 방지)
- `src/app/api/address/route.ts`, `src/app/api/building-data/route.ts` 에서 프록시 처리

### 토스페이먼츠 결제

- 결제 확인(`/api/payments/confirm`) 및 웹훅(`/api/payments/webhook`)은 서버 전용
- 빌링키 저장: `subscriptions.toss_billing_key` — 클라이언트에 절대 노출 금지

---

## PDF 생성 규칙

- `@react-pdf/renderer` 는 **서버 API Route** (`/api/pdf/[propertyId]`) 에서만 실행
- 클라이언트는 API Route 호출 후 응답 Blob을 다운로드 처리
- **subscription_tier 검증** → 반드시 서버에서 `service_role` 키로 검증
  - free 티어: 워터마크 컴포넌트 삽입
  - pro 티어: 워터마크 없음 + 로고/연락처 삽입

---

## 인증 및 라우팅 규칙

- `src/middleware.ts`: Supabase `updateSession` 패턴으로 세션 갱신, 미인증 → `/login` 리다이렉트
- 보호 라우트: `/(dashboard)/**` 전체 — 미인증 접근 차단
- 서버에서 유저 검증: `supabase.auth.getUser()` 사용 — `getSession()` 사용 금지

```ts
// ✅ 서버 컴포넌트/Server Action/API Route
const {
  data: { user },
} = await supabase.auth.getUser();
if (!user) redirect("/login");

// ❌ 금지
const {
  data: { session },
} = await supabase.auth.getSession();
```

---

## Next.js 16 / React 19 주의사항

- **코드 작성 전** `node_modules/next/dist/docs/` 문서 확인 — 학습 데이터와 다른 Breaking Changes 존재
- Tailwind v4: `tailwind.config.js` 없음 — `src/app/globals.css` 에서 `@import "tailwindcss"`, `@theme inline` 방식으로 CSS 변수 정의
- React 19 훅 활용 가능: `use()`, `useOptimistic()`, `useActionState()`
- Server Component 기본 — `'use client'` 는 지도/차트/폼 등 상호작용 필요 시에만 사용

---

## 파일 동시 수정 규칙 요약

| 변경 사항                 | 함께 수정해야 할 파일                                         |
| ------------------------- | ------------------------------------------------------------- |
| Supabase 테이블/컬럼 변경 | `src/types/supabase.ts` (gen types 재실행)                    |
| 계산 함수 수정            | `src/lib/calculations/index.ts` + 시나리오 비교 페이지        |
| 위저드 스텝 추가/제거     | `wizardStore.ts` + 해당 step 라우트 + step indicator 컴포넌트 |
| 구독 티어 정책 변경       | PDF API Route + 프론트 제한 UI + middleware                   |
| 새 외부 API 추가          | 서버 API Route 프록시 + `.env.local` + `.env.example`         |

---

## 금지 사항

- **Prisma 사용 금지** — 이 프로젝트는 Supabase 전용, Supabase 쿼리만 사용
- **클라이언트에서 `SUPABASE_SERVICE_ROLE_KEY` 사용 금지**
- **subscription_tier 검증을 클라이언트에서만 처리 금지** — 반드시 서버 검증 병행
- **계산 로직을 UI 컴포넌트 내부에 직접 작성 금지** — `src/lib/calculations/` 분리 필수
- **PDF 생성을 클라이언트에서 직접 실행 금지** — 서버 API Route 경유 필수
- **Naver Maps API를 Server Component에서 사용 금지** — 클라이언트 컴포넌트 전용
- **도로명주소/공공데이터 API를 클라이언트에서 직접 호출 금지** — API Route 프록시 경유 필수
- **RLS 없이 테이블 배포 금지**
- **`any` 타입 사용 금지** — `strict: true` 준수
- **`console.log` 프로덕션 코드 잔류 금지**
