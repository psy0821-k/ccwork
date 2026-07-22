# 이슈 #3 — 태그 입력 및 추가 (칩으로 표시)

> GitHub: gh issue view 3 참고
> 승인일: 2026-07-21

## 시그니처

### 함수 시그니처
```ts
function addTag(tags: string[], input: string): string[]
```
- `tags`: 현재까지 추가된 태그 배열
- `input`: 사용자가 입력창에 입력한 원본 문자열(trim 전)
- 반환값: `input`을 trim한 값이 비어있지 않고 `tags`에 대소문자 무시 기준으로 존재하지 않으면 새 배열(`[...tags, trimmed]`)을, 그렇지 않으면 `tags`를 그대로 반환

### 에러 케이스
- 해당 없음 — `addTag`는 어떤 입력에도 예외를 던지지 않고 항상 배열을 반환한다.

### Props 타입 (AC4 검증 대상 컴포넌트)
```ts
interface NoteEditorProps {
  selectedNoteId: string | null;
  isCreating: boolean;
  onDone: () => void;
}
```

## 테스트 시나리오

### 정상
- [정상] addTag — 비어있지 않고 아직 존재하지 않는 태그가 주어지면 trim된 값을 배열에 추가해 반환한다 ✅
- [정상] NoteEditor — 유효한 태그 값으로 Enter를 누르면 새 태그 칩을 렌더링하고 입력창을 빈 값으로 초기화한다 ✅
- [정상] NoteEditor — 제목/본문이 이미 입력된 상태에서 태그 입력창의 Enter를 누르면 태그 칩만 추가되고 onDone은 호출되지 않는다 ✅

### 경계
- [경계] addTag — 입력값을 trim했을 때 빈 문자열이면(공백만 또는 완전히 빈 값) 배열을 그대로 반환한다 ✅
- [경계] NoteEditor — 공백만 입력한 상태로 Enter를 누르면 칩을 추가하지 않고 입력창 값을 그대로 유지한다 ✅
- [경계] addTag — 태그를 추가하기 전에 앞뒤 공백을 trim한다 ✅
- [경계] NoteEditor — 앞뒤에 공백이 섞인 값으로 Enter를 누르면 공백이 제거된 trim된 텍스트로 칩을 렌더링한다 ✅

### 예외
- 해당 없음 (이 이슈의 시그니처에는 에러 케이스가 없음)

## AC-시나리오 대조

| AC | 커버 시나리오 |
| --- | --- |
| 정상 입력 시 칩으로 추가된다 | [정상] addTag (trim 후 추가), [정상] NoteEditor (칩 렌더링+입력창 초기화) |
| 공백만 입력하면 추가되지 않는다 | [경계] addTag (배열 불변), [경계] NoteEditor (칩 미생성+입력값 유지) |
| 앞뒤 공백은 trim되어 추가된다 | [경계] addTag (trim), [경계] NoteEditor (trim된 텍스트 렌더링) |
| Enter는 태그 추가 전용이며 폼 제출을 트리거하지 않는다 | [정상] NoteEditor (칩 추가 + onDone 미호출) |

4개 AC 모두 최소 1개 이상의 시나리오로 커버됨.
