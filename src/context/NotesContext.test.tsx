import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { NotesProvider, useNotes } from './NotesContext';
import * as api from '../api/notes';

vi.mock('../api/notes');

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.fetchNotes).mockResolvedValue([]);
});

// 회귀 테스트: docs/features/tag/issue-6.md에 승인된 시나리오
describe('addNote', () => {
  it('should default tags to an empty array when the tags argument is omitted', async () => {
    vi.mocked(api.createNote).mockResolvedValue({
      id: '1',
      title: 't',
      content: 'c',
      createdAt: '',
      updatedAt: '',
      tags: [],
    });

    const { result } = renderHook(() => useNotes(), { wrapper: NotesProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.addNote('t', 'c');
    });

    expect(api.createNote).toHaveBeenCalledWith({ title: 't', content: 'c', tags: [] });
  });
});
