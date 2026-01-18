// src/components/KeyboardShortcuts.tsx
import { useEffect } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';

interface KeyboardShortcutsProps {
  onAddTask: () => void;
  onToggleView: () => void;
  onShowShortcuts: () => void;
}

export default function KeyboardShortcuts({
  onAddTask,
  onToggleView,
  onShowShortcuts
}: KeyboardShortcutsProps) {
  // Define keyboard shortcuts
  useHotkeys('ctrl+n, cmd+n', onAddTask);
  useHotkeys('ctrl+d, cmd+d', onToggleView);
  useHotkeys('shift+/', onShowShortcuts);

  return null; // This component doesn't render anything, just handles shortcuts
}