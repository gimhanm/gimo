export function calculateTotalExpenses(expenses: any[]): number {
  return expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
}

export function calculateTotalSales(sales: any[]): number {
  return sales.reduce((sum, sale) => sum + (parseFloat(sale.total_amount) || 0), 0)
}

export function calculateTotalInventoryValue(products: any[]): number {
  return products.reduce(
    (sum, prod) =>
      sum +
      (parseFloat(prod.cost_price) || 0) * (parseInt(prod.quantity_in_stock) || 0),
    0
  )
}

export function calculateInventorySalesValue(products: any[]): number {
  return products.reduce(
    (sum, prod) =>
      sum +
      (parseFloat(prod.selling_price) || 0) * (parseInt(prod.quantity_in_stock) || 0),
    0
  )
}

export function calculateProfit(sales: number, expenses: number): number {
  return sales - expenses
}

export function calculateProfitMargin(profit: number, sales: number): number {
  if (sales === 0) return 0
  return (profit / sales) * 100
}

export function calculateProductProfit(product: any): number {
  const costPerUnit = parseFloat(product.cost_price) || 0
  const sellingPerUnit = parseFloat(product.selling_price) || 0
  return (sellingPerUnit - costPerUnit) * (parseInt(product.quantity_in_stock) || 0)
}

export function calculateProductMargin(product: any): number {
  const costPerUnit = parseFloat(product.cost_price) || 0
  const sellingPerUnit = parseFloat(product.selling_price) || 0
  if (costPerUnit === 0) return 0
  return ((sellingPerUnit - costPerUnit) / sellingPerUnit) * 100
}

export function groupByDate(items: any[], dateField: string): Map<string, any[]> {
  const grouped = new Map<string, any[]>()

  items.forEach((item) => {
    const date = item[dateField]
    if (!grouped.has(date)) {
      grouped.set(date, [])
    }
    grouped.get(date)!.push(item)
  })

  return grouped
}

export function getMonthlyData(items: any[], dateField: string) {
  const months = new Map<string, number>()

  items.forEach((item) => {
    const date = new Date(item[dateField])
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

    months.set(monthKey, (months.get(monthKey) || 0) + parseFloat(item.amount || item.total_amount || 0))
  })

  return Array.from(months.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, value]) => ({ month, value }))
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`
}
