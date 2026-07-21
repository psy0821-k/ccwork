# 이슈 #8 — 검색어로 노트 찾기 (기본 검색 실행)

> GitHub: gh issue view 8 참고
> 승인일: 2026-07-21

## 시그니처

### 함수 시그니처
```ts
// src/utils/search.ts
interface SearchResult {
  note: Note;
  titleMatch: string | null;
  contentMatch: string | null;
}

function searchNotes(notes: Note[], query: string): SearchResult[]
```
- `notes`: 검색 대상 노트 배열(`NotesContext`의 `notes`)
- `query`: 이미 유효성 검사를 통과한 검색어(`submittedQuery`) — 유효성 검사 자체는 이슈 #10(`validateSearchQuery`)의 책임이라 이 함수는 검사하지 않는다
- 반환값: `title`/`content`에 `query`가 대소문자 무시 부분 문자열로 포함된 노트를 `SearchResult`로 감싸 `createdAt` 내림차순 정렬해 반환 (오타 허용 매칭은 이슈 #9에서 내부 로직만 추가되며 이 시그니처는 바뀌지 않음)
- `titleMatch`/`contentMatch`: 부분 일치한 원본 구간(하이라이트용, 반환은 이슈 #8부터 하되 화면에 "보여주는" 건 이슈 #13 범위)

### 에러 케이스
- 해당 없음 — 매칭이 없어도 빈 배열을 반환할 뿐 예외를 던지지 않는다.

### Props 타입
```ts
// LayoutProps에 추가 (이슈 #8 범위)
interface LayoutProps {
  onNewNote: () => void;
  sidebar: ReactNode;
  main: ReactNode;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearch: () => void;
}
```
(`searchError` 표시는 이슈 #10에서 추가 예정, 이번 범위 아님)

```ts
// src/components/SearchResults.tsx (신규 컴포넌트)
interface SearchResultsProps {
  notes: Note[];
  query: string;
}
```
(`onSelect`/`onClose`는 이슈 #12, 결과 개수는 #14, 페이지네이션은 #15에서 각각 추가 예정)

참고: `App.tsx`는 별도 Props 타입 없이 루트에서 직접 `useState`를 쓰는 기존 패턴이라, `searchQuery`/`submittedQuery`도 ADR-03에 따라 같은 방식(로컬 `useState`)으로 추가되며 별도 시그니처 확정 대상이 아니다.

## 테스트 시나리오

### 정상
- [정상] searchNotes — 검색어가 제목에 부분 문자열로 포함되면 해당 노트를 반환한다
- [정상] searchNotes — 검색어가 본문에 부분 문자열로 포함되면 해당 노트를 반환한다
- [정상] searchNotes — 검색어가 제목과 대소문자만 다르면(예: "react"가 "React"와 매칭) 대소문자를 구분하지 않고 매칭한다
- [정상] searchNotes — 매칭된 노트를 반환할 때 createdAt 내림차순(최신순)으로 정렬한다
- [정상] Layout — 검색 버튼을 클릭하면 검색 입력창에서 Enter를 눌렀을 때와 동일한 onSearch 콜백을 호출한다

### 경계
- [경계] searchNotes — 어떤 노트의 제목/본문에도 검색어가 포함되지 않으면 빈 배열을 반환한다
- [경계] searchNotes — 검색어가 제목 또는 본문 전체와 정확히 일치해도 매칭한다

### 예외
- 해당 없음

## AC-시나리오 대조

| AC | 커버 시나리오 |
| --- | --- |
| 제목에 포함된 검색어로 검색된다 | [정상] searchNotes (제목 매칭) |
| 본문에 포함된 검색어로도 검색된다 | [정상] searchNotes (본문 매칭) |
| 대소문자를 구분하지 않는다 | [정상] searchNotes (대소문자 무시) |
| 결과는 최신 생성순으로 정렬된다 | [정상] searchNotes (createdAt 내림차순) |
| 검색 버튼 클릭으로도 동일하게 실행된다 | [정상] Layout (버튼 클릭 = Enter와 동일 콜백) |

5개 AC 모두 최소 1개 이상의 시나리오로 커버됨. (매칭 없음/완전 일치 경계값은 AC에 명시되진 않았으나 확정된 `searchNotes` 시그니처에서 자연스럽게 파생되는 경계값이라 함께 포함.)
