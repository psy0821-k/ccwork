# 이슈 #7 — 노트 전환 시 태그 미저장 변경 폐기

> GitHub: gh issue view 7 참고
> 승인일: 2026-07-21

## 시그니처

### 함수 시그니처
- 해당 없음 — 별도로 export되는 함수가 아니라, `NoteEditor` 내부 `useEffect`가 `selectedNoteId`/`isCreating` 변경에 반응해 `title`/`content`/`tags`/`tagInput` 로컬 상태를 다시 채우는 동작이다. 이 동작은 컴포넌트 Props(아래)를 통해서만 트리거된다.

### 에러 케이스
- 해당 없음

### Props 타입 (검증 대상 컴포넌트)
```ts
interface NoteEditorProps {
  selectedNoteId: string | null;
  isCreating: boolean;
  onDone: () => void;
}
```
- `selectedNoteId`가 다른 값으로 바뀔 때, 저장되지 않은 로컬 `tags` 상태가 폐기되고 새로 선택된 노트의 저장된 `tags`로 교체되는지를 이 컴포넌트에서 검증한다.

## 테스트 시나리오

### 정상
- [정상] NoteEditor — selectedNoteId가 다른 노트로 바뀌면 저장하지 않은 채 입력 중이던 태그는 폐기되고 새로 선택된 노트의 저장된 태그가 표시된다 ✅
- [정상] NoteEditor — 삭제만 하고 저장하지 않은 태그는 selectedNoteId가 다른 노트로 바뀌었다가 원래 노트로 돌아오면 원래대로 복구되어 표시된다 ✅

### 경계
- [경계] NoteEditor — 태그가 있는 기존 노트에서 새 노트 작성 모드(`isCreating`)로 전환하면 태그 목록이 빈 상태로 초기화된다 ✅

### 예외
- 해당 없음

## AC-시나리오 대조

| AC | 커버 시나리오 |
| --- | --- |
| 저장하지 않고 다른 노트로 이동하면 입력 중이던 태그는 사라진다 | [정상] NoteEditor (미저장 태그 폐기 + 새 노트 값 표시) |
| 저장하지 않고 삭제한 태그도 이동 시 복구된다 | [정상] NoteEditor (삭제 취소 후 원상 복구) |

2개 AC 모두 최소 1개 이상의 시나리오로 커버됨. (`isCreating` 전환 케이스는 AC에 명시되진 않았으나 동일한 `useEffect` 시그니처에서 자연스럽게 파생되는 경계값이라 함께 포함.)
