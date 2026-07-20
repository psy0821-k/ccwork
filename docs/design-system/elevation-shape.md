← [README](./README.md)

# 모양 (Shape / Radius)

| 토큰 | 값 |
|---|---|
| `rounded-sm` | 0.125rem |
| `rounded` (기본) | 0.25rem |
| `rounded-md` | 0.375rem |
| `rounded-lg` | 0.5rem |
| `rounded-xl` | 0.75rem |
| `rounded-full` | 9999px |

- 일반 요소: 4px(0.25rem) — 부드러움(Soft)과 전문 도구다운 견고함 사이의 균형.
- 큰 컨테이너: 8px(0.5rem).
- 포커스 링은 감싸는 요소의 모양을 그대로 따르되 2px 오프셋을 유지한다.

# 입체감 (Elevation & Depth)

저시력 사용자에게 "블러"로 보일 수 있는 부드러운 그림자 대신 **구조적 계층화(Structural Tiering)**를 사용한다.

| 레벨 | 설명 |
|---|---|
| Level 0 (배경) | 순수 흰색 `#FFFFFF` |
| Level 1 (카드/컨테이너) | 연한 회색 배경 `#F1F4F9` + 1px solid 테두리 `#D1D5DB` |
| Level 2 (활성/플로팅) | Primary 컬러 2px solid 테두리로 활성/포커스 상태 표시 (그림자 대신) |

모달처럼 "떠 있는" 요소는 60% 불투명도의 어두운 반투명 배경으로 뒷배경을 dim 처리해 전경 콘텐츠에 시선을 집중시킨다.

## 규칙 요약

- **Do**: 카드/모달 같은 입체감은 1~2px solid 테두리 기반의 구조적 계층으로 표현한다.
- **Do**: 포커스 상태는 2px solid 테두리 + 2px 오프셋 링으로 표현한다.
- **Don't**: 부드럽고 흐릿한 `box-shadow`/`drop-shadow`로 elevation을 표현하지 않는다. **(`PostToolUse` 훅으로 자동 검사됨)**
- **Don't**: 포커스 링을 생략하거나 색상만으로 대체하지 않는다.
