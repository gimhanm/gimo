import { formatCurrency, formatPercentage } from '@/lib/utils/calculations'

interface DashboardMetricsProps {
  totalSales: number
  totalExpenses: number
  profit: number
  profitMargin: number
  inventoryValue: number
  productCount: number
  customerCount: number
  currency: string
}

export default function DashboardMetrics({
  totalSales,
  totalExpenses,
  profit,
  profitMargin,
  inventoryValue,
  productCount,
  customerCount,
  currency,
}: DashboardMetricsProps) {
  const metrics = [
    {
      label: 'Total Sales',
      value: formatCurrency(totalSales, currency),
      icon: '💰',
      color: 'emerald',
      change: '+12.5%',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(totalExpenses, currency),
      icon: '💸',
      color: 'orange',
      change: '+8.2%',
    },
    {
      label: 'Profit',
      value: formatCurrency(profit, currency),
      icon: '📈',
      color: profit >= 0 ? 'green' : 'red',
      change: profit >= 0 ? '+5.1%' : '-3.2%',
    },
    {
      label: 'Profit Margin',
      value: formatPercentage(profitMargin),
      icon: '📊',
      color: 'blue',
      change: '+2.3%',
    },
    {
      label: 'Inventory Value',
      value: formatCurrency(inventoryValue, currency),
      icon: '📦',
      color: 'purple',
      change: `${productCount} products`,
    },
    {
      label: 'Customers',
      value: customerCount.toString(),
      icon: '👥',
      color: 'indigo',
      change: 'Active',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{metric.label}</p>
              <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
              <p className="text-xs text-gray-500 mt-2">{metric.change}</p>
            </div>
            <div className="text-3xl">{metric.icon}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
