import { ReactNode } from 'react';
import { Button } from './Button';

interface LayoutProps {
  onNewNote: () => void;
  sidebar: ReactNode;
  main: ReactNode;
}

export function Layout({ onNewNote, sidebar, main }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
        <h1
          className="text-2xl font-bold text-foreground"
          style={{ fontFamily: 'Boogaloo, sans-serif' }}
        >
          📝 Notes
        </h1>
        <Button onClick={onNewNote} className="px-4 py-2 rounded-xl text-sm font-semibold">
          + 새 노트
        </Button>
      </header>

      {/* 바디 */}
      <div className="flex" style={{ height: 'calc(100vh - 65px)' }}>
        {/* 사이드바 */}
        <div className="w-72 border-r border-border overflow-y-auto bg-muted/50 p-3 space-y-2 shrink-0">
          {sidebar}
        </div>

        {/* 메인 */}
        <div className="flex-1 overflow-y-auto p-8">{main}</div>
      </div>
    </div>
  );
}
