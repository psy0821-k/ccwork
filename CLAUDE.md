# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project purpose

A small React 19 + TypeScript + Vite notes app used as a teaching/practice codebase (실습 프로젝트). It intentionally starts minimal, and features are added incrementally during lessons — each feature's spec lives under `docs/features/<name>/` (`spec-original.md` → raw requirements, `spec-fixed.md` → confirmed data structure/UI pattern/edge cases, `prd.md` → overview/user stories/ADRs/out-of-scope/glossary). Keep this in mind: don't "complete" or over-engineer features beyond what their spec covers unless asked; unspecified parts may be deliberately left as exercises.

## Commands

- `npm run dev` — runs Vite dev server and JSON Server concurrently (needed for the app to actually load data)
- `npm run server` — runs only the JSON Server API (`db.json`) on port 3001, if you need the API alone
- `npm run build` — `tsc` typecheck followed by `vite build`
- `npm run lint` — ESLint with `--fix`
- `npm run format` — Prettier write across the repo
- `npm test` — run Vitest once (`npm run test:watch` for watch mode)
- Single test file: `npx vitest run src/path/to/File.test.tsx`
- App runs at http://localhost:5173, API at http://localhost:3001/notes

Vitest + Testing Library + jsdom are configured (`vite.config.ts`, `src/test-setup.ts`); `src/utils/tags.test.ts` is currently the only test file, covering the pure tag-normalization helpers.

## 커밋 컨벤션

git hook(`husky`)으로 강제되므로 아래 규칙을 지키지 않으면 커밋 자체가 막힌다.

- **pre-commit**: `lint-staged`가 스테이징된 `*.{ts,tsx}` 파일에 `eslint --fix` → `prettier --write`를 실행 (설정: `package.json`의 `lint-staged` 필드).
- **commit-msg**: `commitlint`가 커밋 메시지를 검사 (`commitlint.config.js`).
  - 타입은 `@commitlint/config-conventional`의 `type-enum`을 따른다: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
  - 제목(subject)은 비어 있으면 안 되고 (`subject-empty`, `type-empty`), 50자 이내 소문자로 시작하며 (`subject-max-length`, `subject-case`) 마침표로 끝나지 않는다 (`subject-full-stop`).
  - 본문 작성은 필수가 아니다 — 예전엔 `body-empty`/커스텀 `body-min-lines` 규칙으로 최소 2줄을 강제했으나 제거되었다(불필요하게 형식적인 본문만 늘리는 부작용 때문). 본문을 쓸 경우 제목과 본문 사이에 빈 줄이 있어야 한다 (`body-leading-blank`).

## Architecture

**Data flow is a single Context wrapping a REST-ish JSON Server backend:**

- `src/api/notes.ts` — raw `fetch` calls to JSON Server at `http://localhost:3001` (hardcoded, not env-based). CRUD: `fetchNotes`, `createNote`, `updateNote` (PATCH), `deleteNote`. Timestamps (`createdAt`/`updatedAt`) are set client-side before sending.
- `src/context/NotesContext.tsx` — `NotesProvider` owns all note state (`notes`, `loading`, `error`) and exposes `addNote`/`editNote`/`removeNote`, which call the API and then reconcile local state manually (no refetch-after-write). `useNotes()` is the only way components touch this state; it throws if used outside the provider.
- `db.json` — the JSON Server "database" file; edited directly by JSON Server at runtime, so expect it to change outside of git commits during dev.

**Component structure is shallow and prop-driven, not routed:**

- `App.tsx` owns UI-only state (`selectedNoteId`, `isCreating`) and passes callbacks down; there is no router.
- `Layout.tsx` is a pure presentational shell (header + sidebar/main split) taking `sidebar` and `main` as `ReactNode` props.
- `NoteList.tsx` reads from `useNotes()` and renders `NoteItem.tsx` per note; deletion happens directly from the list.
- `NoteEditor.tsx` handles both create and edit in one component, switching behavior based on `isCreating` vs `selectedNoteId` props, and syncs its local form state from the selected note via `useEffect`.

**Styling** is Tailwind CSS v4 via the `@tailwindcss/vite` plugin (no `tailwind.config.js` — theme is defined with `@theme` in `src/index.css` using CSS custom properties like `--color-background`, `--color-foreground`, `--radius`). Prefer using these semantic tokens (`bg-card`, `text-foreground`, `border-border`, etc.) over raw Tailwind colors to stay consistent with the existing UI.

**Design system**: all new/changed styling (markup, Tailwind classes, `@theme` tokens) must follow `docs/design-system/` (ClearFocus Protocol — colors, typography, spacing, elevation, component specs, and a Do/Don't list). The `design-system` skill (`.claude/skills/design-system/`) points to the relevant doc per task type — use it whenever writing or reviewing style-related code. A subset of rules (no `box-shadow`, no font-weight below 400, no off-palette hex colors) is auto-checked by a `PostToolUse` hook (`.claude/hooks/check-design-system.cjs`, wired in `.claude/settings.json`) after every Edit/Write — violations block with a message so the file gets fixed in the same turn. Note: the current `@theme` tokens in `src/index.css` (Pretendard/Boogaloo fonts, existing color values) predate this design system and haven't been migrated yet — see `docs/design-system/README.md` for the known gap.

**Security (env vars & secrets)**: no env vars exist yet, but if one is ever introduced, follow the global `security-rules` skill (`~/.claude/skills/security-rules/`).

**Language convention:** UI copy, comments, and commit messages in this repo are predominantly Korean — match this when adding user-facing text or comments.

## 구현 패턴

### 컴포넌트 구현 패턴

- **하나의 파일에는 하나의 책임만 둔다.** 컴포넌트는 UI 렌더링만, `context/`는 상태 관리만, `api/`는 fetch 호출만, `types/`는 타입 정의만, `utils/`는 컴포넌트/상태에 종속되지 않는 순수 함수만 담당한다 (`NoteEditor.tsx`가 생성/수정 폼을 둘 다 다루는 것도 "노트 폼 편집"이라는 하나의 책임 안에 있는 것이지, fetch나 전역 상태까지 떠맡지는 않는다). `utils/`의 함수는 렌더링·상태와 분리되어 있어 단위 테스트하기 쉽다는 게 존재 이유다 (`utils/tags.ts`의 `addTag`/`removeTag`와 그 테스트가 예). 새 기능을 추가할 때 기존 파일에 다른 책임을 섞기보다, 책임에 맞는 파일을 새로 만들 것.
- 컴포넌트는 `interface XxxProps`를 파일 상단에 정의하고, 함수 시그니처에서 구조 분해 할당으로 props를 받는다 (`Layout.tsx`, `NoteItem.tsx`, `NoteEditor.tsx` 등).
- 로딩/에러/빈 상태는 컴포넌트 최상단에서 조건부 early return으로 처리한다 (`NoteList.tsx`의 `loading` → `error` → 빈 배열 순서, `NoteEditor.tsx`의 "아무것도 선택 안 된 상태").
- JSX 내부에 한국어로 구역을 설명하는 주석을 단다 (`{/* 헤더 */}`, `{/* 사이드바 */}`, `{/* 버튼 영역 */}` 등). 새 컴포넌트를 작성할 때도 이 스타일을 따를 것.
- 스타일은 Tailwind 유틸리티 클래스를 JSX에 인라인으로 작성하며, 별도의 CSS 모듈이나 styled-components는 쓰지 않는다.

### 상태 관리 방식

- 서버 데이터(`notes` 목록)는 `NotesContext`에서만 관리하고, `useNotes()` 훅으로만 접근한다. 여러 컴포넌트가 공유해야 하는 데이터는 이 패턴을 따를 것.
- 화면 전환/선택 같은 로컬 UI 상태(`selectedNoteId`, `isCreating`, 폼 입력값 등)는 해당 컴포넌트의 `useState`에 그대로 두고 Context로 올리지 않는다 — 상태를 지역적으로 최소화하는 방식.
- Redux, Zustand 등 외부 상태 관리 라이브러리는 사용하지 않으며, Context + `useState`/`useEffect` 조합만 사용한다.
- 선택된 항목이 바뀔 때 폼을 동기화하는 것처럼 파생 상태를 맞출 때는 `useEffect`를 사용한다 (`NoteEditor.tsx`).

### API 호출 패턴

- 모든 API 호출은 `src/api/notes.ts`에 순수 함수(클래스나 객체 아님)로 모아두고, 컴포넌트에서 직접 `fetch`를 호출하지 않는다.
- 각 함수는 `fetch` → `res.ok` 체크 → 실패 시 `throw new Error('...')` → 성공 시 `res.json()` 반환의 동일한 구조를 따른다.
- `createdAt`/`updatedAt` 같은 타임스탬프는 서버가 아니라 클라이언트(`api/notes.ts`)에서 생성해 요청 본문에 포함시킨다.
- Context(`NotesContext.tsx`)는 API 함수를 감싸서 로컬 상태(`notes` 배열)를 수동으로 갱신한다 — 쓰기 작업 후 전체를 다시 `fetchNotes()` 하지 않고, 응답값으로 배열을 직접 patch/append/filter 한다.

### 네이밍 패턴

- 컴포넌트: PascalCase, 파일명과 컴포넌트명이 동일 (`NoteEditor.tsx` → `NoteEditor`), named export 사용.
- Props 타입: `<컴포넌트명>Props` (`LayoutProps`, `NoteItemProps`, `NoteEditorProps`, `NoteListProps`).
- 커스텀 훅: `use` 접두사 (`useNotes`).
- 이벤트 핸들러: `handle` 접두사 (`handleSelectNote`, `handleNewNote`, `handleSave`).
- 불리언 상태/props: `is` 접두사 (`isCreating`, `isSelected`).
- `api/notes.ts`의 함수명은 CRUD 동사를 그대로 사용: `fetchNotes`, `createNote`, `updateNote`, `deleteNote`.
- `utils/`의 함수명은 동사형으로 짓는다 (`addTag`, `removeTag`).
- import는 전부 상대 경로(`../types/note`, `../context/NotesContext`)이며 경로 별칭(`@/...`)은 설정되어 있지 않다.

### 발견된 일관성 없는 패턴 (참고용, 새 코드 작성 시 임의로 통일하지 말 것)

- **export 방식 불일치**: `App.tsx`만 `export default App`을 사용하고, 나머지 컴포넌트(`Layout`, `NoteEditor`, `NoteItem`, `NoteList`)는 전부 named export (`export function X`)를 사용한다.
- **CRUD 동사 네이밍 불일치**: API 레이어(`api/notes.ts`)는 `create/update/delete`를 쓰는데, 이를 감싸는 Context(`NotesContext.tsx`)는 같은 동작에 `add/edit/remove`라는 다른 동사를 쓴다 (`createNote`→`addNote`, `updateNote`→`editNote`, `deleteNote`→`removeNote`). `fetchNotes`만 별도 래퍼 이름 없이 그대로 쓰인다.
- **lint 억제 주석**: `NoteEditor.tsx`의 `useEffect`에 `// eslint-disable-line react-hooks/exhaustive-deps`가 있고, 파생 값인 `selectedNote`를 의도적으로 deps에서 제외했다. 비슷한 패턴을 추가할 때 규칙을 그대로 복사하기보다 실제로 필요한지 확인할 것.

## 컨벤션 위배 대응 방침

새 코드나 문서(PRD, spec 등)를 작성·검토하다가 이 문서에 적힌 컨벤션을 위배하는 부분을 발견하면, 조용히 알아서 고치지 말 것. 대신:

1. 위배된 부분과 위배 내용을 구체적으로 짚는다(파일/줄 단위).
2. 어떤 컨벤션(이 문서의 어느 문장)에 근거해 위배로 판단했는지 밝힌다.
3. 어떻게 수정하면 좋을지 구체적인 대안을 제안한다.
4. 왜 그 대안이 나은지 이유를 설명한다.
5. 사용자의 확인을 받은 뒤에만 실제로 반영한다.

`design-system` 스킬의 `PostToolUse` 훅처럼 자동으로 되돌리는 장치가 없는 컨벤션(네이밍, 파일 책임 분리, 문서 구조 등)에 특히 해당된다.
