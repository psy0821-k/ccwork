← [README](./README.md)

# 타이포그래피 (Typography)

폰트: **Atkinson Hyperlegible Next** — 비슷한 글자 모양(`i`, `I`, `1` 등)의 구분을 극대화하기 위한 접근성 특화 서체.

| 스타일 | 크기 | 굵기 | 행간 | 자간 |
|---|---|---|---|---|
| `display-lg` | 40px | 800 | 1.2 | -0.02em |
| `display-lg-mobile` | 32px | 800 | 1.2 | - |
| `headline-md` | 28px | 700 | 1.3 | - |
| `title-lg` | 22px | 700 | 1.4 | - |
| `body-lg` | 18px | 400 | 1.6 | - |
| `body-md` | 16px | 400 | 1.6 | - |
| `label-bold` | 14px | 700 | 1.4 | 0.02em |
| `label-sm` | 12px | 500 | 1.4 | - |

## 규칙 요약

- **Do**: 본문 행간은 1.6배로 넉넉하게 유지해 난독증·시각 추적 어려움이 있는 사용자를 보조한다.
- **Do**: 폰트 굵기는 400 이상만 사용한다.
- **Don't**: light/thin 굵기(400 미만, Tailwind `font-thin`/`font-extralight`/`font-light`, CSS `font-weight: 100~300`)를 사용하지 않는다 — 획 가독성을 해친다. **(`PostToolUse` 훅으로 자동 검사됨)**
