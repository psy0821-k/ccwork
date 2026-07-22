# 이슈 #9 — 오타 허용 매칭 (편집 거리 기반)

> GitHub: gh issue view 9 참고
> 승인일: 2026-07-21

## 시그니처

### 함수 시그니처
```ts
// src/utils/levenshtein.ts
function calculateLevenshteinDistance(query: string, token: string): number
```
- `query`: 검색어(또는 검색어와 비교되는 쪽의 문자열)
- `token`: `title`/`content`를 공백 기준으로 토큰화한 단어 하나
- 반환값: `query`를 `token`으로(또는 그 반대로) 바꾸는 데 필요한 최소 삽입/삭제/치환 횟수(항상 0 이상의 정수, 알고리즘 자체는 대칭이라 인자 순서와 무관하게 같은 값을 반환한다). 대소문자 정규화는 호출부(`searchNotes`의 토큰화 단계)에서 이미 처리된 값을 받는다고 가정하며, 이 함수 자체는 대소문자를 구분하는 범용 알고리즘이다.

`searchNotes(notes: Note[], query: string): SearchResult[]` (이슈 #8에서 확정, 시그니처 변경 없음) — 내부적으로 `title`/`content`를 공백 기준 토큰화한 뒤, 각 토큰과 `query`의 `calculateLevenshteinDistance`가 1 이하이면 매칭에 포함하는 동작이 추가된다(이슈 #8의 부분 문자열 매칭과 OR 결합).

### 에러 케이스
- 해당 없음 — 빈 문자열을 포함한 어떤 입력에도 항상 0 이상의 정수를 반환한다.

### Props 타입
- 해당 없음 — 이 이슈의 AC는 전부 매칭 로직(순수 함수) 레벨에서 검증 가능하며 컴포넌트 동작 변경이 없다.

## 테스트 시나리오

### 정상
- [정상] calculateLevenshteinDistance — 두 문자열이 동일하면 거리 0을 반환한다 / should return 0 when the two strings are identical
- [정상] searchNotes — 본문 토큰과 검색어의 편집 거리가 1이면(한 글자 오타) 해당 노트를 결과에 포함한다 / should include a note when a content token has an edit distance of 1 from the query (one-character typo)

### 경계
- [경계] calculateLevenshteinDistance — 같은 길이의 두 문자열에서 한 글자만 다르면 거리 1을 반환한다 / should return 1 when exactly one character differs between two same-length strings
- [경계] calculateLevenshteinDistance — 두 문자열 중 하나가 빈 문자열이면 나머지 문자열의 길이를 반환한다 / should return the length of the other string when one of the two strings is empty
- [경계] searchNotes — 부분 일치가 없고 가장 가까운 토큰의 편집 거리가 2 이상이면 해당 노트를 결과에서 제외한다 / should not include a note when no token has a substring match and the closest token's edit distance from the query is 2 or more

### 예외
- 해당 없음

## AC-시나리오 대조

| AC | 커버 시나리오 |
| --- | --- |
| 한 글자 오타가 있어도 결과에 포함된다 | [정상] searchNotes (편집거리 1 매칭), [경계] calculateLevenshteinDistance (거리 1) |
| 편집 거리가 2 이상이면 매칭되지 않는다 | [경계] searchNotes (거리 2 이상 매칭 안 됨) |

2개 AC 모두 최소 1개 이상의 시나리오로 커버됨. (`calculateLevenshteinDistance`의 동일 문자열/빈 문자열 케이스는 AC에 명시되진 않았으나 확정된 시그니처에서 자연스럽게 파생되는 경계값이라 함께 포함.)
