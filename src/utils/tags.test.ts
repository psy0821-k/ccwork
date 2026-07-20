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
});
