import { toast } from 'sonner'

// Hook personalizado para toasts com funcionalidades avançadas
export const useToast = () => {
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Texto copiado!', { duration: 2000 })
      return true
    } catch (error) {
      console.error('Erro ao copiar:', error)
      toast.error('Erro ao copiar texto')
      return false
    }
  }

  const showError = (
    message: string,
    options?: {
      description?: string
      duration?: number
      copyable?: boolean
    }
  ) => {
    const { description, duration = 15000, copyable = true } = options || {}

    const toastOptions: any = {
      description,
      duration,
      dismissible: true,
    }

    if (copyable) {
      toastOptions.action = {
        label: 'Copiar',
        onClick: () => copyToClipboard(description || message),
      }

      toastOptions.onClick = () => copyToClipboard(description || message)
    }

    return toast.error(message, toastOptions)
  }

  const showSuccess = (
    message: string,
    options?: {
      description?: string
      duration?: number
    }
  ) => {
    const { description, duration = 5000 } = options || {}
    return toast.success(message, { description, duration })
  }

  const showWarning = (
    message: string,
    options?: {
      description?: string
      duration?: number
      copyable?: boolean
    }
  ) => {
    const { description, duration = 8000, copyable = false } = options || {}

    const toastOptions: any = {
      description,
      duration,
      dismissible: true,
    }

    if (copyable) {
      toastOptions.action = {
        label: 'Copiar',
        onClick: () => copyToClipboard(description || message),
      }
    }

    return toast.warning(message, toastOptions)
  }

  const showInfo = (
    message: string,
    options?: {
      description?: string
      duration?: number
    }
  ) => {
    const { description, duration = 5000 } = options || {}
    return toast.info(message, { description, duration })
  }

  // Toast persistente para erros críticos
  const showPersistentError = (
    message: string,
    description?: string
  ) => {
    return toast.error(message, {
      description,
      duration: Infinity, // Não desaparece automaticamente
      dismissible: true,
      action: {
        label: 'Copiar Erro',
        onClick: () => copyToClipboard(description || message),
      },
      cancel: {
        label: 'Fechar',
        onClick: () => {}, // Apenas fecha
      },
    })
  }

  return {
    success: showSuccess,
    error: showError,
    warning: showWarning,
    info: showInfo,
    persistentError: showPersistentError,
    copyToClipboard,
  }
}

export default useToast