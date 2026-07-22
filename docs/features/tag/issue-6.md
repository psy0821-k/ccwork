# 이슈 #6 — 태그 없이 노트 저장

> GitHub: gh issue view 6 참고
> 승인일: 2026-07-21

## 시그니처

### 함수 시그니처
```ts
addNote: (title: string, content: string, tags?: string[]) => Promise<void>   // NotesContextType
editNote: (id: string, updates: Partial<Note>) => Promise<void>              // NotesContextType
```
- `addNote`의 `tags`는 선택 인자이며, 생략 시 `NotesContext.tsx` 구현에서 기본값 `[]`로 채워진다.
- `editNote`의 `updates.tags`가 빈 배열이거나 아예 없으면(`Partial<Note>`) 태그 없는 상태로 저장된다.
- 이슈 범위상 새 함수를 만들지 않고, 기존 시그니처가 "태그 없음"을 표현할 수 있음을 확인한다.

### 에러 케이스
- 해당 없음 — 태그가 없는 것 자체는 에러 조건이 아니다(PRD: 태그는 필수 입력이 아님).

### Props 타입 (검증 대상 컴포넌트)
```ts
interface NoteEditorProps {
  selectedNoteId: string | null;
  isCreating: boolean;
  onDone: () => void;
}
```
- "저장" 클릭 시 `handleSave`가 `addNote`/`editNote`를 어떤 `tags` 값으로 호출하는지를 이 컴포넌트에서 검증한다.

## 테스트 시나리오

### 정상
- [정상] NoteEditor — 태그를 하나도 추가하지 않고 새 노트를 저장하면 빈 태그 배열로 addNote를 호출한다 ✅
- [정상] NoteEditor — 기존 노트의 태그를 모두 삭제한 뒤 저장하면 빈 태그 배열로 editNote를 호출한다 ✅

### 경계
- [경계] addNote — tags 인자가 생략되면 기본값으로 빈 배열을 사용한다 ✅

### 예외
- 해당 없음

## AC-시나리오 대조

| AC | 커버 시나리오 |
| --- | --- |
| 새 노트를 태그 없이 저장할 수 있다(`tags: []`로 생성) | [정상] NoteEditor (addNote 호출), [경계] addNote (기본값 `[]`) |
| 기존 노트에서 태그를 모두 지우고 저장할 수 있다(`tags: []`로 수정) | [정상] NoteEditor (editNote 호출) |

2개 AC 모두 최소 1개 이상의 시나리오로 커버됨.
