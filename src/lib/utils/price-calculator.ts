interface ProductPrice {
  id: string
  productId: string
  minQuantity?: number
  maxQuantity?: number
  minArea?: number
  maxArea?: number
  minTime?: number
  maxTime?: number
  unitPrice: number
  isActive: boolean
  effectiveFrom: string
  effectiveUntil?: string
  isCurrentlyEffective?: boolean
  isExpired?: boolean
}

interface Product {
  id: string
  name: string
  type: 'UNIT' | 'SQUARE_METER' | 'TIME' | 'COMPOSITE'
  unitOfMeasure: string
  minQuantity: number
  minArea: number
  minTime: number
  currentPrices?: ProductPrice[]
}

interface PriceCalculationParams {
  product: Product
  quantity?: number
  width?: number  // em cm
  height?: number // em cm
  timeMinutes?: number
}

interface PriceCalculationResult {
  unitPrice: number
  totalPrice: number
  appliedPrice: ProductPrice | null
  calculatedQuantity: number
  priceRange: string
  wasAdjusted: boolean
  adjustmentReason?: string
}

export function calculateProductPrice(params: PriceCalculationParams): PriceCalculationResult {
  const { product, quantity = 0, width = 0, height = 0, timeMinutes = 0 } = params

  if (!product.currentPrices || product.currentPrices.length === 0) {
    return {
      unitPrice: 0,
      totalPrice: 0,
      appliedPrice: null,
      calculatedQuantity: 0,
      priceRange: 'Sem preços cadastrados',
      wasAdjusted: false
    }
  }

  // Determinar a quantidade efetiva baseada no tipo de produto
  let effectiveQuantity = 0
  let calculationBase = ''

  switch (product.type) {
    case 'UNIT':
    case 'COMPOSITE':
      effectiveQuantity = Math.max(quantity, product.minQuantity || 1)
      calculationBase = 'quantidade'
      break

    case 'SQUARE_METER':
      if (width > 0 && height > 0) {
        // Converter cm² para m²
        const areaM2 = (width * height) / 10000
        effectiveQuantity = Math.max(areaM2, product.minArea || 0)
        calculationBase = 'área'
      } else {
        effectiveQuantity = product.minArea || 0
        calculationBase = 'área'
      }
      break

    case 'TIME':
      effectiveQuantity = Math.max(timeMinutes, product.minTime || 0)
      calculationBase = 'tempo'
      break

    default:
      effectiveQuantity = quantity || 0
      calculationBase = 'quantidade'
  }

  // Encontrar o preço aplicável baseado na quantidade efetiva
  let applicablePrice: ProductPrice | null = null

  // Filtrar apenas preços ativos e efetivos
  // Nota: Removemos o filtro !price.isExpired pois o backend pode marcar preços como expirados
  // mas ainda serem válidos para uso em cálculos
  const validPrices = product.currentPrices.filter(price =>
    price.isActive &&
    price.isCurrentlyEffective
  )

  if (validPrices.length === 0) {
    return {
      unitPrice: 0,
      totalPrice: 0,
      appliedPrice: null,
      calculatedQuantity: effectiveQuantity,
      priceRange: 'Nenhum preço válido encontrado',
      wasAdjusted: false
    }
  }

  // Buscar preço baseado no tipo de produto
  for (const price of validPrices) {
    let matches = false

    switch (product.type) {
      case 'UNIT':
      case 'COMPOSITE':
        matches = (
          (!price.minQuantity || effectiveQuantity >= price.minQuantity) &&
          (!price.maxQuantity || effectiveQuantity <= price.maxQuantity)
        )
        break

      case 'SQUARE_METER':
        matches = (
          (!price.minArea || effectiveQuantity >= price.minArea) &&
          (!price.maxArea || effectiveQuantity <= price.maxArea)
        )
        break

      case 'TIME':
        matches = (
          (!price.minTime || effectiveQuantity >= price.minTime) &&
          (!price.maxTime || effectiveQuantity <= price.maxTime)
        )
        break
    }

    if (matches) {
      // Se encontramos uma faixa exata, usamos ela
      applicablePrice = price
      break
    }
  }

  // Se não encontramos faixa exata, usar lógica inteligente para fallback
  if (!applicablePrice) {
    // Ordenar preços por quantidade/área/tempo mínimo
    const sortedPrices = [...validPrices].sort((a, b) => {
      const aMin = a.minQuantity || a.minArea || a.minTime || 0
      const bMin = b.minQuantity || b.minArea || b.minTime || 0
      return aMin - bMin
    })

    // Verificar se a quantidade está acima de todas as faixas
    const isAboveAllRanges = sortedPrices.every(price => {
      const maxValue = price.maxQuantity || price.maxArea || price.maxTime
      return maxValue && effectiveQuantity > maxValue
    })

    // Verificar se a quantidade está abaixo de todas as faixas
    const isBelowAllRanges = sortedPrices.every(price => {
      const minValue = price.minQuantity || price.minArea || price.minTime || 0
      return effectiveQuantity < minValue
    })

    if (isAboveAllRanges) {
      // Se está acima de todas as faixas, usar a maior faixa (último no array ordenado)
      applicablePrice = sortedPrices[sortedPrices.length - 1]
    } else if (isBelowAllRanges) {
      // Se está abaixo de todas as faixas, usar a menor faixa (primeiro no array ordenado)
      applicablePrice = sortedPrices[0]
    } else {
      // Para casos intermediários, usar a menor faixa (comportamento anterior)
      applicablePrice = sortedPrices[0]
    }
  }

  if (!applicablePrice) {
    return {
      unitPrice: 0,
      totalPrice: 0,
      appliedPrice: null,
      calculatedQuantity: effectiveQuantity,
      priceRange: 'Nenhum preço aplicável',
      wasAdjusted: false
    }
  }

  // Calcular valores
  const unitPrice = applicablePrice.unitPrice
  const totalPrice = effectiveQuantity * unitPrice

  // Verificar se houve ajuste na quantidade
  let wasAdjusted = false
  let adjustmentReason = ''

  const originalQuantity = product.type === 'SQUARE_METER'
    ? (width * height) / 10000
    : product.type === 'TIME'
      ? timeMinutes
      : quantity

  if (effectiveQuantity > originalQuantity) {
    wasAdjusted = true
    adjustmentReason = `${calculationBase} ajustada para o mínimo permitido`
  }

  // Gerar string da faixa de preço
  let priceRange = ''
  switch (product.type) {
    case 'UNIT':
    case 'COMPOSITE':
      if (applicablePrice.minQuantity && applicablePrice.maxQuantity) {
        priceRange = `${applicablePrice.minQuantity} - ${applicablePrice.maxQuantity} unidades`
      } else if (applicablePrice.minQuantity) {
        priceRange = `A partir de ${applicablePrice.minQuantity} unidades`
      } else if (applicablePrice.maxQuantity) {
        priceRange = `Até ${applicablePrice.maxQuantity} unidades`
      } else {
        priceRange = 'Qualquer quantidade'
      }
      break

    case 'SQUARE_METER':
      if (applicablePrice.minArea && applicablePrice.maxArea) {
        priceRange = `${applicablePrice.minArea.toFixed(2)} - ${applicablePrice.maxArea.toFixed(2)} m²`
      } else if (applicablePrice.minArea) {
        priceRange = `A partir de ${applicablePrice.minArea.toFixed(2)} m²`
      } else if (applicablePrice.maxArea) {
        priceRange = `Até ${applicablePrice.maxArea.toFixed(2)} m²`
      } else {
        priceRange = 'Qualquer área'
      }
      break

    case 'TIME':
      if (applicablePrice.minTime && applicablePrice.maxTime) {
        priceRange = `${applicablePrice.minTime} - ${applicablePrice.maxTime} min`
      } else if (applicablePrice.minTime) {
        priceRange = `A partir de ${applicablePrice.minTime} min`
      } else if (applicablePrice.maxTime) {
        priceRange = `Até ${applicablePrice.maxTime} min`
      } else {
        priceRange = 'Qualquer tempo'
      }
      break
  }

  return {
    unitPrice,
    totalPrice,
    appliedPrice: applicablePrice,
    calculatedQuantity: effectiveQuantity,
    priceRange,
    wasAdjusted,
    adjustmentReason
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}