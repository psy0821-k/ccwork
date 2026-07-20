# 디자인 시스템: ClearFocus Protocol

> stitch에서 제공한 디자인 시스템 정보를 정리한 문서. **모든 스타일 작업(컴포넌트 마크업, Tailwind 클래스, `src/index.css`의 `@theme` 토큰 등)은 이 문서를 기준으로 참고·적용한다.**

작업 중 Claude가 이 문서를 자동으로 참고하도록 `.claude/skills/design-system/` 스킬이 등록되어 있고, 일부 규칙(그림자 금지, 얇은 폰트 굵기 금지 등)은 `.claude/settings.json`의 `PostToolUse` 훅으로 자동 검사된다 — 위반 시 Claude가 직접 고치도록 차단 메시지를 받는다.

## 문서 구성

| 파일 | 내용 |
|---|---|
| [colors.md](./colors.md) | 색상 토큰, 상태 표현 원칙 |
| [typography.md](./typography.md) | 폰트, 타입 스케일, 굵기/행간 규칙 |
| [spacing-layout.md](./spacing-layout.md) | 간격 스케일, 레이아웃/터치 타깃 규칙 |
| [elevation-shape.md](./elevation-shape.md) | radius, elevation(입체감) 규칙 |
| [components.md](./components.md) | 버튼/체크박스/인풋/칩/카드 컴포넌트 스펙 |

## 브랜드 방향

- **핵심 가치**: 급진적인 명료함(radical clarity)과 인지적 부담 최소화. 효율성과 접근성을 우선하는 사용자를 대상으로 하며, 가능한 한 **WCAG 2.1 Level AAA**를 만족한다.
- **성격**: 신뢰할 수 있고(dependable), 포용적이며(inclusive), 철저히 기능적(functional)이다. 과제 수행을 방해하는 장식적 요소("노이즈")는 전부 제거한다.
- **스타일**: 모던 미니멀 + 하이컨트라스트 악센트. 미묘한 그라데이션이나 저대비 장식 요소 대신 구조적 명료함(structural clarity)을 사용한다.

## Do / Don't

### Do
- 상태(에러/성공/우선순위)는 색상 + 아이콘 + 텍스트 라벨을 **항상 함께** 표시한다.
- 모든 인터랙티브 요소에 최소 44×44px 히트 영역을 확보한다.
- 본문 텍스트 행간은 1.6배 이상으로 유지한다.
- 포커스 상태는 2px solid 테두리 + 2px 오프셋 링으로 표현한다(키보드 내비게이션 필수 요소).
- 카드/모달 같은 입체감은 1~2px solid 테두리 기반의 구조적 계층(Structural Tiering)으로 표현한다.
- 완료/비활성 등 상태 변화는 두 가지 이상의 시각 신호(예: 취소선 + 불투명도)로 표시한다.
- 폰트 굵기는 400 이상만 사용한다.
- 데스크톱 본문 컨테이너는 800px로 제한해 가독성을 지킨다.
- 시맨틱 컬러 토큰(`primary`, `on-surface`, `error` 등)을 이름 그대로 참조해 일관성을 유지한다.

### Don't
- 부드럽고 흐릿한 `box-shadow`로 elevation을 표현하지 않는다 (저시력 사용자에게 블러로 보임) — 대신 solid border 사용. **(`PostToolUse` 훅으로 자동 검사됨)**
- 색상만으로 상태(에러/성공/우선순위 등)를 구분하지 않는다.
- light/thin 폰트 굵기(400 미만)를 사용하지 않는다. **(`PostToolUse` 훅으로 자동 검사됨)**
- 미묘한 그라데이션이나 순수 장식용 시각 요소를 추가하지 않는다.
- 포커스 링을 생략하거나 색상만으로 대체하지 않는다 — 반드시 2px 오프셋 링을 포함한다.
- 히트 영역이 44×44px보다 작은 인터랙티브 요소를 만들지 않는다.
- 데스크톱 본문 컨테이너 너비를 800px보다 넓히지 않는다(가로 스캔 피로도 증가).
- 체크박스 완료 상태를 취소선 없이 색상 변경만으로 표시하지 않는다.
- 팔레트에 없는 임의의 hex 색상(예: Tailwind `bg-[#123456]`)을 쓰지 않는다 — 시맨틱 토큰을 사용한다. **(`PostToolUse` 훅으로 자동 검사됨)**

## 참고: 현재 코드베이스와의 차이

`src/index.css`의 `@theme`(현재: `--color-background: hsl(0 0% 94%)`, `--font-sans: 'Pretendard Variable'`, `--font-display: 'Boogaloo'` 등)은 이 문서의 색상·서체 토큰과 다르다. 이 문서는 앞으로의 스타일 작업 기준으로 채택된 것이며, 기존 토큰을 이 문서에 맞춰 교체하는 작업은 별도로 요청 시 진행한다.
