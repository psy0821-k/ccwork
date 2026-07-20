---
name: design-system
description: 이 프로젝트(ccwork)의 디자인 시스템(ClearFocus Protocol) 문서를 참고하는 스킬. 사용자가 "버튼 만들어줘", "스타일 입혀줘", "색상 바꿔줘", "카드 컴포넌트 추가", "Tailwind 클래스 정리", "UI 다듬어줘", "포커스 스타일 추가" 처럼 컴포넌트 마크업/Tailwind 클래스/CSS를 새로 작성하거나 수정하는 모든 작업, 그리고 기존 스타일 코드가 디자인 시스템을 따르는지 검토할 때 반드시 사용한다. 로직만 바꾸는 작업(상태 관리, API 호출 등 시각적 요소가 없는 변경)에는 쓸 필요 없다.
---

# 디자인 시스템 — ClearFocus Protocol

## 왜 이 스킬이 필요한가

`docs/design-system/`에 색상·타이포그래피·간격·컴포넌트 스펙과 Do/Don't가 정리되어 있다.
이 스킬은 스타일 관련 작업을 할 때마다 그 문서를 빠뜨리지 않고 참고하도록 강제하기 위한 것이다.
일부 규칙(그림자 금지, 얇은 폰트 굵기 금지, 팔레트 밖 hex 금지)은 `.claude/settings.json`의
`PostToolUse` 훅(`.claude/hooks/check-design-system.cjs`)이 Edit/Write 직후 자동으로 검사하고
위반 시 차단 메시지를 돌려준다 — 이 스킬은 그 훅이 잡지 못하는 나머지 규칙(터치 타깃 크기,
상태를 색상만으로 표시하지 않기, 포커스 링, 800px 컨테이너 등)까지 놓치지 않기 위한 것이다.

## 절차

### 1. 항상 지켜야 할 핵심 규칙부터 확인한다

아래 표는 자주 위반되는 규칙 요약이다. 전체 목록은 `docs/design-system/README.md`의 Do/Don't 섹션을 참고한다.

- 상태(에러/성공/우선순위)는 색상 + 아이콘 + 텍스트를 함께 표시한다 (색상 단독 금지).
- 인터랙티브 요소는 최소 44×44px 히트 영역, `focus-visible` 시 2px solid 테두리 + 2px 오프셋 링.
- elevation은 `box-shadow`가 아니라 solid border 기반 구조적 계층으로 표현한다.
- 폰트 굵기는 400 이상만 사용한다.
- 색상은 팔레트 시맨틱 토큰만 사용한다(임의 hex 금지).

### 2. 작업 내용에 맞는 참조 파일을 읽는다

전체를 매번 다 읽지 말고, 작업 종류에 맞는 파일만 골라 읽는다.

| 작업 내용 | 읽을 파일 |
|---|---|
| 색상/배경/텍스트 색 지정, 에러·성공 상태 표시 | `docs/design-system/colors.md` |
| 폰트 크기/굵기/행간 지정 | `docs/design-system/typography.md` |
| padding/margin/gap, 컨테이너 너비, 반응형 레이아웃 | `docs/design-system/spacing-layout.md` |
| border-radius, 카드/모달 입체감, 포커스 링 | `docs/design-system/elevation-shape.md` |
| 버튼/체크박스/인풋/칩/카드 등 구체적 컴포넌트 구현 | `docs/design-system/components.md` |
| 전체 개요, Do/Don't 전체 목록이 필요할 때 | `docs/design-system/README.md` |

### 3. `src/index.css`의 `@theme` 토큰과 대조한다

현재 `src/index.css`는 이 문서의 색상·서체 토큰과 다르다(`docs/design-system/README.md`의
"현재 코드베이스와의 차이" 참고). 새 스타일 작업은 이 문서 기준을 따르되, 기존 토큰 자체를
바꾸는 건 별도 요청이 있을 때만 한다 — 마음대로 `@theme`를 갈아엎지 않는다.

### 4. 작성 후 자체 점검

`PostToolUse` 훅이 잡아주는 항목(그림자, 얇은 폰트, 임의 hex) 외에, 훅이 못 잡는 규칙(터치
타깃 크기, 색상 단독 상태 표시, 포커스 링 생략)은 커밋 전에 직접 `docs/design-system/README.md`의
Do/Don't와 대조해 확인한다.
