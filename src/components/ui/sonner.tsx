"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      toastOptions={{
        duration: 10000, // 10 segundos por padrão
        unstyled: false,
        classNames: {
          toast: "group-[.toaster]:cursor-pointer group-[.toaster]:select-text group-[.toaster]:transition-all",
          title: "group-[.toaster]:select-text",
          description: "group-[.toaster]:select-text",
          error: "group-[.toaster]:border-red-500 group-[.toaster]:bg-red-50 group-[.toaster]:text-red-900 dark:group-[.toaster]:bg-red-900/10 dark:group-[.toaster]:text-red-400",
          actionButton: "group-[.toaster]:bg-primary group-[.toaster]:text-primary-foreground group-[.toaster]:hover:bg-primary/90",
          cancelButton: "group-[.toaster]:bg-muted group-[.toaster]:text-muted-foreground group-[.toaster]:hover:bg-muted/80",
        },
      }}
      pauseWhenPageIsHidden
      closeButton
      richColors
      expand
      position="top-right"
      visibleToasts={5}
      gap={8}
      {...props}
    />
  )
}

export { Toaster }
