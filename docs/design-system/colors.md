← [README](./README.md)

# 색상 (Colors)

색맹(적록색맹·청황색맹 포함) 접근성을 검증한 고대비 팔레트.

| 토큰 | 값 | 용도 |
|---|---|---|
| `background` / `surface` | `#f9f9fc` | 기본 배경 |
| `surface-dim` | `#dadadc` | 저채도 배경 |
| `surface-bright` | `#f9f9fc` | 밝은 배경 |
| `surface-container-lowest` | `#ffffff` | 최하단 컨테이너 |
| `surface-container-low` | `#f3f3f6` | 낮은 컨테이너 |
| `surface-container` | `#eeeef0` | 기본 컨테이너 |
| `surface-container-high` | `#e8e8ea` | 높은 컨테이너 |
| `surface-container-highest` | `#e2e2e5` | 최상단 컨테이너 |
| `on-surface` | `#1a1c1e` | 배경 위 기본 텍스트 (Ink) |
| `on-surface-variant` | `#434653` | 배경 위 보조 텍스트 |
| `outline` | `#737685` | 기본 테두리 |
| `outline-variant` | `#c3c6d6` | 저대비 테두리 |
| `primary` | `#003187` / **Primary Blue `#0046B8`** | 주요 액션, 버튼 (흰색 대비 7:1) |
| `on-primary` | `#ffffff` | primary 위 텍스트 |
| `primary-container` / `on-primary-container` | `#0046b8` / `#acc0ff` | primary 보조 배경/텍스트 |
| `secondary` | **Secondary Teal `#006B5D`** | 보조 마커, 진행 표시 |
| `on-secondary` / `secondary-container` / `on-secondary-container` | `#ffffff` / `#9cefdd` / `#0b6f61` | secondary 계열 |
| `tertiary` / `on-tertiary` / `tertiary-container` / `on-tertiary-container` | `#642500` / `#ffffff` / `#84390e` / `#ffaf8a` | 3차 강조 |
| `error` | `#ba1a1a` | 에러 테두리/텍스트 |
| `on-error` / `error-container` / `on-error-container` | `#ffffff` / `#ffdad6` / `#93000a` | 에러 보조 |

> `primary-fixed`, `secondary-fixed-dim` 등 fixed 계열을 포함한 전체 토큰은 stitch 원본 frontmatter를 참고. 실제 구현 시 CSS 커스텀 프로퍼티(`--color-*`)로 등록해 Tailwind에서 `bg-primary`, `text-on-surface` 같은 시맨틱 클래스로 사용한다.

## 상태 표현 원칙

색상은 상태의 유일한 지표가 되어서는 안 된다. 에러는 아이콘(예: 느낌표) + 텍스트 라벨을 함께 표시하고, 성공은 체크 아이콘을 함께 표시한다.

## 규칙 요약

- **Do**: 시맨틱 컬러 토큰(`primary`, `on-surface`, `error` 등)을 이름 그대로 참조한다.
- **Don't**: 팔레트에 없는 임의의 hex 색상(Tailwind `bg-[#123456]` 같은 arbitrary value)을 쓰지 않는다. `src/index.css`의 `@theme` 안에서 토큰 값을 정의할 때만 hex/hsl 리터럴을 사용한다.
- **Don't**: 색상만으로 상태를 구분하지 않는다 (아이콘/텍스트 병행 필수).
