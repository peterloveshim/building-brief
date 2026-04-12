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
