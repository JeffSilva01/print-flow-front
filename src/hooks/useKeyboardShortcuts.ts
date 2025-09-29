import { useEffect, useCallback } from 'react'

interface KeyboardShortcutConfig {
  key: string
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  action: () => void
  description: string
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcutConfig[], enabled = true) {
  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    if (!enabled) return

    // Ignorar se estiver em um input, textarea ou elemento editável
    const target = event.target as HTMLElement
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable ||
      target.getAttribute('role') === 'textbox'
    ) {
      return
    }

    const shortcut = shortcuts.find(s =>
      s.key.toLowerCase() === event.key.toLowerCase() &&
      !!s.ctrlKey === event.ctrlKey &&
      !!s.shiftKey === event.shiftKey &&
      !!s.altKey === event.altKey
    )

    if (shortcut) {
      event.preventDefault()
      event.stopPropagation()
      shortcut.action()
    }
  }, [shortcuts, enabled])

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyPress)
      return () => document.removeEventListener('keydown', handleKeyPress)
    }
  }, [handleKeyPress, enabled])
}

export function formatShortcut(config: Pick<KeyboardShortcutConfig, 'key' | 'ctrlKey' | 'shiftKey' | 'altKey'>): string {
  const parts: string[] = []

  if (config.ctrlKey) parts.push('Ctrl')
  if (config.shiftKey) parts.push('Shift')
  if (config.altKey) parts.push('Alt')

  parts.push(config.key.toUpperCase())

  return parts.join(' + ')
}