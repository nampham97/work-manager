import { useEffect } from 'react';
import { useTaskStore } from '../store/useTaskStore';

export const useKeyboardShortcuts = () => {
  const { toggleFocusMode, appState } = useTaskStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K for quick capture focus
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const input = document.querySelector('input[placeholder*="main focus"]') as HTMLInputElement;
        if (input) {
          input.focus();
        }
      }

      // Escape to exit focus mode
      if (e.key === 'Escape' && appState.isFocusMode) {
        e.preventDefault();
        toggleFocusMode();
        // Ensure SmartCapture input still shows placeholder after exiting focus mode
        // The placeholder is always present in the input element, so no action needed
      }

      // Cmd+Shift+F or Ctrl+Shift+F for focus mode
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        toggleFocusMode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleFocusMode, appState.isFocusMode]);
};

