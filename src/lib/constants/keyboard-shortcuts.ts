// Configurações centralizadas de atalhos de teclado

export const KEYBOARD_SHORTCUTS = {
  // Atalhos para gerenciamento de itens de pedido
  ORDER_ITEMS: {
    ADD_PRODUCT: {
      key: 'n',
      description: 'Adicionar produto',
      display: 'N'
    },
    EDIT_LAST: {
      key: 'e',
      description: 'Editar último item',
      display: 'E'
    },
    REMOVE_LAST: {
      key: 'd',
      description: 'Remover último item',
      display: 'D'
    }
  },

  // Atalhos globais para modais
  MODAL: {
    SUBMIT: {
      key: 'Enter',
      ctrlKey: true,
      description: 'Salvar',
      display: 'Ctrl + Enter'
    },
    CANCEL: {
      key: 'Escape',
      description: 'Cancelar',
      display: 'Esc'
    }
  },

  // Atalhos para navegação em formulários
  FORM: {
    NEXT_FIELD: {
      key: 'Tab',
      description: 'Próximo campo',
      display: 'Tab'
    },
    PREV_FIELD: {
      key: 'Tab',
      shiftKey: true,
      description: 'Campo anterior',
      display: 'Shift + Tab'
    }
  }
} as const

// Helper para converter configuração em formato usado pelo hook
export function createShortcutConfig(shortcut: any, action: () => void) {
  return {
    key: shortcut.key,
    ctrlKey: shortcut.ctrlKey || false,
    shiftKey: shortcut.shiftKey || false,
    altKey: shortcut.altKey || false,
    action,
    description: shortcut.description
  }
}

// Helper para criar lista de hints para exibição
export function createShortcutHints(shortcuts: Record<string, any>) {
  return Object.values(shortcuts).map(shortcut => ({
    keys: shortcut.display,
    description: shortcut.description
  }))
}