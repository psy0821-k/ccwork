import { describe, it, expect } from 'vitest';
import { addTag, removeTag } from './tags';

describe('addTag', () => {
  it('공백을 trim하여 추가한다', () => {
    expect(addTag([], '  React  ')).toEqual(['React']);
  });

  it('trim 후 빈 문자열이면 추가하지 않는다', () => {
    expect(addTag(['React'], '   ')).toEqual(['React']);
  });

  it('대소문자를 구분하지 않고 중복을 판단한다', () => {
    expect(addTag(['React'], 'react')).toEqual(['React']);
  });

  it('중복일 경우 기존 표기를 그대로 유지한다', () => {
    const result = addTag(['React'], 'REACT');
    expect(result).toEqual(['React']);
  });

  it('중복이 아니면 기존 순서 뒤에 추가한다', () => {
    expect(addTag(['React'], 'TypeScript')).toEqual(['React', 'TypeScript']);
  });

  // 회귀 테스트: docs/features/tag/issue-3.md, issue-4.md에 승인된 시나리오
  it('should add the trimmed value to the array when the input is non-empty and not a duplicate', () => {
    expect(addTag(['a'], '  React  ')).toEqual(['a', 'React']);
  });

  it('should return the array unchanged when the trimmed input is an empty string', () => {
    const tags = ['React'];
    expect(addTag(tags, '   ')).toBe(tags);
  });

  it('should trim leading and trailing whitespace before adding the tag', () => {
    expect(addTag([], '  TypeScript  ')).toEqual(['TypeScript']);
  });

  it('should return the array unchanged when the input differs from an existing tag only in case', () => {
    const tags = ['React'];
    expect(addTag(tags, 'react')).toBe(tags);
  });

  it('should return the array unchanged when the input exactly matches an existing tag', () => {
    const tags = ['React'];
    expect(addTag(tags, 'React')).toBe(tags);
  });
});

describe('removeTag', () => {
  it('일치하는 태그를 제거한다', () => {
    expect(removeTag(['React', 'TypeScript'], 'React')).toEqual(['TypeScript']);
  });

  it('나머지 태그의 순서는 바뀌지 않는다', () => {
    expect(removeTag(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('일치하는 태그가 없으면 그대로 반환한다', () => {
    expect(removeTag(['React'], 'Vue')).toEqual(['React']);
  });

  // 회귀 테스트: docs/features/tag/issue-5.md에 승인된 시나리오
  it('should remove only the matching tag and preserve the order of the remaining tags', () => {
    expect(removeTag(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('should return an empty array when removing the only remaining tag', () => {
    expect(removeTag(['React'], 'React')).toEqual([]);
  });

  it('should return the array unchanged when the given tag does not exist in the list', () => {
    const tags = ['React'];
    expect(removeTag(tags, 'Vue')).toEqual(tags);
  });
});
