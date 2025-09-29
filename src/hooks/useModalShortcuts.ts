import { useEffect } from 'react'
import { KEYBOARD_SHORTCUTS } from '@/lib/constants/keyboard-shortcuts'

interface UseModalShortcutsProps {
  isOpen: boolean
  onSubmit?: () => void
  onCancel?: () => void
  canSubmit?: boolean
}

export function useModalShortcuts({
  isOpen,
  onSubmit,
  onCancel,
  canSubmit = true
}: UseModalShortcutsProps) {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl + Enter para submeter
      if (
        onSubmit &&
        canSubmit &&
        event.key === KEYBOARD_SHORTCUTS.MODAL.SUBMIT.key &&
        event.ctrlKey === KEYBOARD_SHORTCUTS.MODAL.SUBMIT.ctrlKey
      ) {
        event.preventDefault()
        event.stopPropagation()
        onSubmit()
        return
      }

      // Escape para cancelar
      if (
        onCancel &&
        event.key === KEYBOARD_SHORTCUTS.MODAL.CANCEL.key &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        // Verificar se não está em um input para evitar conflitos
        const target = event.target as HTMLElement
        if (
          target.tagName !== 'INPUT' &&
          target.tagName !== 'TEXTAREA' &&
          !target.isContentEditable
        ) {
          event.preventDefault()
          event.stopPropagation()
          onCancel()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onSubmit, onCancel, canSubmit])
}