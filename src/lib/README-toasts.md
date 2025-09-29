# Sistema de Toasts Melhorado

Este documento explica como usar o sistema de toasts melhorado que agora suporta:

## ✨ Funcionalidades

- **⏱️ Duração estendida**: Toasts de erro ficam 15 segundos (em vez de 3-5s)
- **🖱️ Pausa no hover**: Quando você passa o mouse sobre o toast, ele pausa o timer
- **📋 Cópia com clique**: Clique no toast ou no botão "Copiar" para copiar o texto
- **🎨 Melhor estilização**: Visual mais atrativo com animações suaves
- **🔄 Texto selecionável**: Todo o texto do toast pode ser selecionado

## 🎯 Como Usar

### 1. Hook Personalizado (Recomendado)

```typescript
import { useToast } from '@/hooks/useToast'

function MyComponent() {
  const toast = useToast()

  const handleError = () => {
    // Toast de erro copiável que fica 15 segundos
    toast.error('Erro ao processar pagamento', {
      description: 'Detalhes técnicos: Connection timeout after 30s',
      duration: 15000,
      copyable: true
    })
  }

  const handleSuccess = () => {
    toast.success('Pagamento processado com sucesso!')
  }

  const handlePersistentError = () => {
    // Para erros críticos que precisam atenção
    toast.persistentError(
      'Erro crítico no sistema',
      'Stack trace: Error at line 42...'
    )
  }
}
```

### 2. Toast Direto (Funciona automaticamente)

```typescript
import { toast } from 'sonner'

// Agora todos os toasts já vêm com as melhorias
toast.error('Mensagem de erro', {
  description: 'Detalhes do erro',
  duration: 15000,
  action: {
    label: 'Copiar',
    onClick: () => {/* lógica de cópia */}
  }
})
```

## 🔧 Configurações Automáticas

O sistema foi configurado automaticamente com:

- **Duração padrão**: 10 segundos (geral), 15 segundos (erros)
- **Posição**: Top-right
- **Máximo visível**: 5 toasts
- **Pausar**: Quando a página não está visível
- **Botão fechar**: Sempre presente
- **Cores ricas**: Baseadas no tema atual

## 🎨 Interações Visuais

- **Hover**: Toast pausa e se move ligeiramente para destacar
- **Clique**: Copia automaticamente o conteúdo
- **Botão "Copiar"**: Alternativa explícita para cópia
- **Indicador visual**: Pequeno ponto no canto indica que é clicável

## 📝 Exemplos de Uso Específico

### Erros de API
```typescript
// Já configurado automaticamente no interceptor da API
// Mostra erro + detalhes + botão copiar
```

### Sucesso com ação
```typescript
toast.success('Produto criado!', {
  action: {
    label: 'Ver',
    onClick: () => navigate('/products/123')
  }
})
```

### Warning copiável
```typescript
toast.warning('Estoque baixo', {
  description: 'Apenas 3 unidades restantes',
  copyable: true
})
```

## 🚀 Benefícios

1. **Melhor UX**: Usuários têm tempo suficiente para ler mensagens de erro
2. **Debug facilitado**: Cópia fácil de erros para suporte técnico
3. **Menos frustração**: Mensagens não desaparecem no meio da leitura
4. **Acessibilidade**: Textos selecionáveis e controles visuais claros
5. **Consistência**: Comportamento uniforme em toda a aplicação

## 🔄 Migração

Código existente continua funcionando normalmente, mas agora com as melhorias automáticas. Para aproveitar ao máximo, use o hook `useToast` em novos componentes.