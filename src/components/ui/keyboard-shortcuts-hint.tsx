import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Keyboard } from 'lucide-react'

interface ShortcutHint {
  keys: string
  description: string
}

interface KeyboardShortcutsHintProps {
  shortcuts: ShortcutHint[]
  title?: string
  className?: string
}

export function KeyboardShortcutsHint({ shortcuts, title = "Atalhos de Teclado", className }: KeyboardShortcutsHintProps) {
  if (shortcuts.length === 0) return null

  return (
    <Card className={`bg-muted/30 border-dashed ${className}`}>
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <Keyboard className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">{title}</span>
        </div>
        <div className="space-y-1">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{shortcut.description}</span>
              <Badge variant="outline" className="text-xs font-mono bg-background">
                {shortcut.keys}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}