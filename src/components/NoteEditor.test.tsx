import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NoteEditor } from './NoteEditor';
import * as NotesContextModule from '../context/NotesContext';
import { Note } from '../types/note';

vi.mock('../context/NotesContext', () => ({
  useNotes: vi.fn(),
}));

const mockUseNotes = vi.mocked(NotesContextModule.useNotes);

function setupMockNotes(overrides: Partial<ReturnType<typeof NotesContextModule.useNotes>> = {}) {
  const addNote = vi.fn().mockResolvedValue(undefined);
  const editNote = vi.fn().mockResolvedValue(undefined);
  mockUseNotes.mockReturnValue({
    notes: [],
    loading: false,
    error: null,
    addNote,
    editNote,
    removeNote: vi.fn(),
    ...overrides,
  });
  return { addNote, editNote };
}

beforeEach(() => {
  vi.clearAllMocks();
});

// 회귀 테스트: docs/features/tag/issue-3.md, issue-4.md, issue-5.md, issue-6.md, issue-7.md에 승인된 시나리오
describe('NoteEditor', () => {
  it('should render a new tag chip and clear the input when Enter is pressed with a valid tag value', () => {
    setupMockNotes();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    const tagInput = screen.getByPlaceholderText('태그를 입력하고 Enter');
    fireEvent.change(tagInput, { target: { value: 'React' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toBeInTheDocument();
    expect(tagInput).toHaveValue('');
  });

  it('should only add a tag chip and not call onDone when Enter is pressed in the tag input while title/content are filled', () => {
    const onDone = vi.fn();
    setupMockNotes();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={onDone} />);

    fireEvent.change(screen.getByPlaceholderText('제목'), { target: { value: '제목' } });
    fireEvent.change(screen.getByPlaceholderText('내용을 입력하세요...'), {
      target: { value: '내용' },
    });
    const tagInput = screen.getByPlaceholderText('태그를 입력하고 Enter');
    fireEvent.change(tagInput, { target: { value: 'React' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('should not add a chip and should keep the input value when Enter is pressed with only whitespace', () => {
    setupMockNotes();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    const tagInput = screen.getByPlaceholderText('태그를 입력하고 Enter');
    fireEvent.change(tagInput, { target: { value: '   ' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });

    expect(screen.queryByRole('button', { name: /태그 삭제$/ })).not.toBeInTheDocument();
    expect(tagInput).toHaveValue('   ');
  });

  it('should render a trimmed chip when Enter is pressed with leading/trailing whitespace mixed into the value', () => {
    setupMockNotes();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    const tagInput = screen.getByPlaceholderText('태그를 입력하고 Enter');
    fireEvent.change(tagInput, { target: { value: '  React  ' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });

    expect(screen.getByRole('button', { name: 'React 태그 삭제' })).toBeInTheDocument();
  });

  it('should not clear the input value when Enter is pressed with a value that duplicates an existing tag case-insensitively', () => {
    const note: Note = {
      id: '1',
      title: 't',
      content: 'c',
      createdAt: '',
      updatedAt: '',
      tags: ['React'],
    };
    setupMockNotes({ notes: [note] });
    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    const tagInput = screen.getByPlaceholderText('태그를 입력하고 Enter');
    fireEvent.change(tagInput, { target: { value: 'react' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });

    expect(tagInput).toHaveValue('react');
  });

  it('should remove only the clicked chip and keep the remaining chips in order', () => {
    const note: Note = {
      id: '1',
      title: 't',
      content: 'c',
      createdAt: '',
      updatedAt: '',
      tags: ['a', 'b', 'c'],
    };
    setupMockNotes({ notes: [note] });
    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'b 태그 삭제' }));

    const remainingLabels = screen
      .getAllByRole('button', { name: /태그 삭제$/ })
      .map((btn) => btn.getAttribute('aria-label'));
    expect(remainingLabels).toEqual(['a 태그 삭제', 'c 태그 삭제']);
  });

  it('should render an empty tag list without error when the last remaining chip is deleted', () => {
    const note: Note = {
      id: '1',
      title: 't',
      content: 'c',
      createdAt: '',
      updatedAt: '',
      tags: ['a'],
    };
    setupMockNotes({ notes: [note] });
    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'a 태그 삭제' }));

    expect(screen.queryByRole('button', { name: /태그 삭제$/ })).not.toBeInTheDocument();
  });

  it('should call addNote with an empty tag array when saving a new note without adding any tags', async () => {
    const { addNote } = setupMockNotes();
    render(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('제목'), { target: { value: '제목' } });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() => expect(addNote).toHaveBeenCalledWith('제목', '', []));
  });

  it('should call editNote with an empty tag array after deleting all tags from an existing note and saving', async () => {
    const note: Note = {
      id: '1',
      title: '제목',
      content: '내용',
      createdAt: '',
      updatedAt: '',
      tags: ['a'],
    };
    const { editNote } = setupMockNotes({ notes: [note] });
    render(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'a 태그 삭제' }));
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() =>
      expect(editNote).toHaveBeenCalledWith('1', { title: '제목', content: '내용', tags: [] }),
    );
  });

  it("should discard unsaved tags and show the newly selected note's saved tags when selectedNoteId changes to a different note", () => {
    const noteA: Note = {
      id: '1',
      title: 'A',
      content: 'a',
      createdAt: '',
      updatedAt: '',
      tags: ['x'],
    };
    const noteB: Note = {
      id: '2',
      title: 'B',
      content: 'b',
      createdAt: '',
      updatedAt: '',
      tags: ['y'],
    };
    setupMockNotes({ notes: [noteA, noteB] });
    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );

    const tagInput = screen.getByPlaceholderText('태그를 입력하고 Enter');
    fireEvent.change(tagInput, { target: { value: 'unsaved' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });
    expect(screen.getByRole('button', { name: 'unsaved 태그 삭제' })).toBeInTheDocument();

    rerender(<NoteEditor selectedNoteId="2" isCreating={false} onDone={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'unsaved 태그 삭제' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'y 태그 삭제' })).toBeInTheDocument();
  });

  it('should restore a deleted-but-unsaved tag when selectedNoteId moves away and back to the original note', () => {
    const noteA: Note = {
      id: '1',
      title: 'A',
      content: 'a',
      createdAt: '',
      updatedAt: '',
      tags: ['x'],
    };
    const noteB: Note = {
      id: '2',
      title: 'B',
      content: 'b',
      createdAt: '',
      updatedAt: '',
      tags: ['y'],
    };
    setupMockNotes({ notes: [noteA, noteB] });
    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'x 태그 삭제' }));
    expect(screen.queryByRole('button', { name: 'x 태그 삭제' })).not.toBeInTheDocument();

    rerender(<NoteEditor selectedNoteId="2" isCreating={false} onDone={vi.fn()} />);
    rerender(<NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'x 태그 삭제' })).toBeInTheDocument();
  });

  it('should reset the tag list to empty when switching from an existing note with tags to new-note creation mode', () => {
    const note: Note = {
      id: '1',
      title: 'A',
      content: 'a',
      createdAt: '',
      updatedAt: '',
      tags: ['x'],
    };
    setupMockNotes({ notes: [note] });
    const { rerender } = render(
      <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'x 태그 삭제' })).toBeInTheDocument();

    rerender(<NoteEditor selectedNoteId={null} isCreating={true} onDone={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /태그 삭제$/ })).not.toBeInTheDocument();
  });
});
