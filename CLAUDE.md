# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@.claude/rules/design-guide.md
@.claude/rules/calculation-engine.md

## Commands

```bash
npm run dev       # 개발 서버 시작
npm run build     # 프로덕션 빌드
npm start         # 프로덕션 서버 시작
npm run lint      # ESLint 실행
```

타입 검사는 별도 스크립트가 없으므로 직접 실행:

```bash
npx tsc --noEmit  # TypeScript 타입 검사
```

## Architecture

Next.js 16 App Router 기반 프로젝트. `src/app/` 디렉터리가 라우팅의 기준이며, 모든 컴포넌트는 기본적으로 Server Component다.

- `src/app/layout.tsx` — 루트 레이아웃 (폰트·메타데이터 설정)
- `src/app/page.tsx` — 홈페이지 (`/` 경로)
- `src/app/globals.css` — 전역 스타일 (Tailwind v4 + CSS 변수)

경로 별칭: `@/*` → `./src/*`

## Tech Stack

- **Next.js 16.2.3** + **React 19.2.4** — 학습 데이터와 다를 수 있는 Breaking Changes 포함 (AGENTS.md 경고 참고)
- **TypeScript 5** strict mode
- **Tailwind CSS v4** — `@import "tailwindcss"` 방식, `@theme inline` 으로 CSS 변수 정의
- **ESLint 9** — flat config 방식 사용

## Next.js 16 Breaking Changes (필수 숙지)

### Middleware → Proxy 파일 컨벤션 변경

Next.js 16부터 `middleware.ts` 파일 컨벤션은 **deprecated**. 반드시 `proxy.ts`를 사용한다.

```
❌ src/middleware.ts  +  export function middleware(request) { ... }
✅ src/proxy.ts      +  export function proxy(request) { ... }
```

- 파일명: `middleware.ts` → `proxy.ts`
- 함수명: `export function middleware` → `export function proxy` (또는 default export)
- `config.matcher` 등 나머지 API는 동일
- 헬퍼 파일(예: `src/lib/supabase/middleware.ts`)은 Next.js 파일 컨벤션과 무관하므로 그대로 사용 가능

## PDF 생성 (불변 원칙)

> **⚠️ 경고**: PDF 관련 파일은 화면 디자인이 변경되지 않는 한 절대 수정 금지.

### PDF 관련 파일

| 파일                                | 역할                                               |
| ----------------------------------- | -------------------------------------------------- |
| `src/lib/pdf/print-template.ts`     | HTML 보고서 템플릿 (레이아웃·스타일·데이터 바인딩) |
| `src/lib/pdf/chart-svg.ts`          | 순수 SVG 바차트·라인차트 생성                      |
| `src/lib/pdf/puppeteer.ts`          | Puppeteer HTML → A4 PDF 변환                       |
| `src/lib/pdf/generate.ts`           | PDF 생성 진입점                                    |
| `src/app/api/pdf/generate/route.ts` | PDF 다운로드 API Route                             |

### 핵심 설계 원칙 (변경 금지)

- **렌더링 엔진**: Puppeteer(Chromium) + 순수 SVG. `@react-pdf/renderer`는 레거시(차트 렌더링 불가)로 유지만 함
- **차트 높이 고정**: 두 차트 모두 `viewBox="0 0 1034 460"` 고정 → 5년/30년 등 연도 수에 관계없이 렌더링 높이 일정
- **자연 페이지 흐름**: 강제 페이지 분리 없음. CSS `page-break-inside: avoid`(작은 섹션) / `auto`(현금흐름 테이블)로 자동 배분
- **섹션 클래스 구분**:
  - `.section` — `page-break-inside: avoid` (KPI·차트 등 중간 분리 방지)
  - `.section-flow` — `page-break-inside: auto` (현금흐름표처럼 행 많은 섹션, 여러 페이지 허용)
