import { toast } from 'sonner'

// Função para copiar texto para a área de transferência
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    toast.success('Texto copiado para a área de transferência!', {
      duration: 2000,
    })
  } catch (error) {
    console.error('Erro ao copiar texto:', error)
    toast.error('Erro ao copiar texto')
  }
}

// Função para criar toasts com funcionalidade de cópia
export const showErrorToast = (
  message: string,
  options?: {
    description?: string
    duration?: number
    dismissible?: boolean
  }
) => {
  const { description, duration = 15000, dismissible = true } = options || {}

  return toast.error(message, {
    description,
    duration,
    dismissible,
    onClick: () => copyToClipboard(description || message),
    onMouseEnter: (event) => {
      // Pausa o timer quando o mouse está sobre o toast
      const toastElement = event.currentTarget as HTMLElement
      toastElement.style.animationPlayState = 'paused'
    },
    onMouseLeave: (event) => {
      // Resume o timer quando o mouse sai do toast
      const toastElement = event.currentTarget as HTMLElement
      toastElement.style.animationPlayState = 'running'
    },
    action: {
      label: 'Copiar',
      onClick: () => copyToClipboard(description || message),
    },
  })
}

export const showSuccessToast = (
  message: string,
  options?: {
    description?: string
    duration?: number
  }
) => {
  const { description, duration = 5000 } = options || {}

  return toast.success(message, {
    description,
    duration,
  })
}

export const showWarningToast = (
  message: string,
  options?: {
    description?: string
    duration?: number
  }
) => {
  const { description, duration = 8000 } = options || {}

  return toast.warning(message, {
    description,
    duration,
  })
}

export const showInfoToast = (
  message: string,
  options?: {
    description?: string
    duration?: number
  }
) => {
  const { description, duration = 5000 } = options || {}

  return toast.info(message, {
    description,
    duration,
  })
}