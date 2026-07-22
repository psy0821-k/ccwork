# 이슈 #3 — AC 검증 결과

> 대상 문서: `docs/features/tag/issue-3.md`
> 검증 방식: ac-verifier agent (테스트 통과 여부가 아닌 AC 의도 충족 여부를 코드 직접 확인으로 판단)
> 검증일: 2026-07-22

## 검증 대상

- 이슈: GitHub #3 "태그 입력 및 추가 (칩으로 표시)"
- 구현: `src/utils/tags.ts` (`addTag`), `src/components/NoteEditor.tsx`
- 테스트: `src/utils/tags.test.ts`, `src/components/NoteEditor.test.tsx`
- 참고: `npx vitest run src/utils/tags.test.ts src/components/NoteEditor.test.tsx` → 68 tests passed (판단 근거가 아닌 참고용)

## AC별 결과

| AC | 결과 |
| --- | --- |
| 정상 입력 시 칩으로 추가된다 | ✅ 충족 |
| 공백만 입력하면 추가되지 않는다 | ✅ 충족 |
| 앞뒤 공백은 trim되어 추가된다 | ✅ 충족 |
| Enter는 태그 추가 전용이며 폼 제출을 트리거하지 않는다 | ✅ 충족 |

### AC1 — 정상 입력 시 칩으로 추가된다

- `addTag(['a'], '  React  ')` → `['a', 'React']` (`src/utils/tags.ts:1-9`, 테스트 `src/utils/tags.test.ts:5-7,27-29`)
- `NoteEditor.tsx:36-45`의 `handleTagInputKeyDown`이 `addTag(tags, tagInput)` 결과가 원본과 다르면(`next !== tags`) `setTags(next)` + `setTagInput('')`를 호출 — 칩 렌더링과 입력창 초기화가 한 번에 일어남
- 테스트(`NoteEditor.test.tsx:34-44`)도 칩 렌더링과 `tagInput` 초기화를 모두 검증

### AC2 — 공백만 입력하면 추가되지 않는다

- `addTag`는 `trim()` 후 빈 문자열이면 `tags`를 그대로(같은 참조로) 반환 (`tags.ts:2-3`)
- `handleTagInputKeyDown`은 `next === tags`일 때 `return`하므로 `setTagInput('')`가 호출되지 않아 입력값이 그대로 유지됨
- 테스트(`NoteEditor.test.tsx:63-73`)가 칩 미생성뿐 아니라 입력값 유지(`toHaveValue('   ')`)까지 확인

### AC3 — 앞뒤 공백은 trim되어 추가된다

- `addTag`는 trim된 값을 배열에 push (`tags.ts:2,8`)
- 테스트(`NoteEditor.test.tsx:75-84`)가 `'  React  '` 입력 후 칩 라벨이 trim된 텍스트로 렌더링되는지 DOM에서 직접 확인

### AC4 — Enter는 태그 추가 전용이며 폼 제출을 트리거하지 않는다

- `handleTagInputKeyDown`은 Enter가 아니면 즉시 return, Enter면 값 유무와 무관하게 `e.preventDefault()`를 먼저 호출
- `onDone`은 `handleSave`(저장 성공 시)와 취소 버튼의 `onClick`에서만 호출되며, `handleTagInputKeyDown` 경로에는 전혀 없음
- 테스트(`NoteEditor.test.tsx:46-61`)가 제목/본문이 채워진 상태에서 태그 입력창 Enter 시 칩만 추가되고 `onDone`은 호출되지 않음을 검증

**참고 사실**: `src` 전체에 `<form>` 요소가 없음(grep 결과 없음). 따라서 AC 문구의 "폼 제출 방지"는 네이티브 HTML form-submit이 아니라 "Enter가 실수로 저장 로직을 호출하지 않는 것"을 의미하며, 현재 구조(별도 `<form>` 없음 + `onDone`이 태그 입력 경로와 완전히 분리)는 이 의도를 충분히 충족한다. AC 문구와 실제 구조 사이의 표현 차이일 뿐 기능적 결함은 아니다.

## 종합

4개 AC 모두 충족. `addTag`의 순수 함수 구현과 `NoteEditor`의 이벤트 핸들러가 `issue-3.md`에 명시된 시그니처·AC 의도를 정확히 반영하며, 대응 테스트도 칩 렌더링과 입력값 상태를 모두 검증하는 수준으로 작성되어 있다.

## 추가 제안 (현재 갭은 아니지만 견고성 강화용)

1. **IME(한글) 조합 중 Enter 처리** — `handleTagInputKeyDown`에 `e.nativeEvent.isComposing` 체크가 없음. 한국어 입력기로 태그 입력 시 조합 확정 Enter가 잡혀 미완성 문자열이 태그로 추가될 수 있음. 한국어 중심 앱이라 실사용에서 발생 가능성 있음.
2. **Enter 외 키(Tab, Comma 등)에서 태그 미추가 회귀 테스트** — 현재 코드는 안전하지만 명시적 부정 테스트가 없음.
3. **제목/본문 입력창에서 Enter를 눌러도 저장이 트리거되지 않는지** — 현재는 `<form>`이 없어 안전하지만, 향후 `<form>`이 추가될 경우를 대비한 회귀 방지 테스트 제안.
