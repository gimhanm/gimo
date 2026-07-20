'use client'

import { getMonthlyData } from '@/lib/utils/calculations'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface DashboardChartsProps {
  expenses: any[]
  sales: any[]
  products: any[]
  currency: string
}

export default function DashboardCharts({
  expenses,
  sales,
  products,
  currency,
}: DashboardChartsProps) {
  const monthlyExpenses = getMonthlyData(expenses, 'date')
  const monthlySales = getMonthlyData(sales, 'date')

  const combinedData = monthlyExpenses.map((exp) => {
    const sale = monthlySales.find((s) => s.month === exp.month)
    return {
      month: exp.month,
      expenses: exp.value,
      sales: sale?.value || 0,
    }
  })

  // Product performance data
  const topProducts = products
    .sort((a, b) => b.quantity_in_stock - a.quantity_in_stock)
    .slice(0, 5)
    .map((p) => ({
      name: p.name,
      stock: p.quantity_in_stock,
      value: p.quantity_in_stock * parseFloat(p.selling_price),
    }))

  const categoryStock = [
    { name: 'In Stock', value: products.filter((p) => p.quantity_in_stock > 0).length },
    { name: 'Low Stock', value: products.filter((p) => p.quantity_in_stock > 0 && p.quantity_in_stock < 5).length },
    { name: 'Out of Stock', value: products.filter((p) => p.quantity_in_stock === 0).length },
  ]

  const COLORS = ['#10b981', '#f59e0b', '#ef4444']

  return (
    <div className="space-y-6">
      {/* Monthly Trends */}
      {combinedData.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Sales vs Expenses</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981' }}
                name="Sales"
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ fill: '#f59e0b' }}
                name="Expenses"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        {topProducts.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Top Products by Stock</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#9ca3af" angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="stock" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Inventory Status */}
        {products.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Inventory Status</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryStock}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryStock.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Empty State */}
      {combinedData.length === 0 && topProducts.length === 0 && (
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-600">
            No data available yet. Start by adding expenses, sales, or products.
          </p>
        </div>
      )}
    </div>
  )
}
