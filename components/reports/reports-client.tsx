'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import DashboardLayout from '@/components/layout/dashboard-layout'
import {
  calculateTotalExpenses,
  calculateTotalSales,
  calculateProfit,
  calculateProfitMargin,
  formatCurrency,
} from '@/lib/utils/calculations'

interface ReportsClientProps {
  businessId: string
  businessName: string
}

export default function ReportsClient({ businessId, businessName }: ReportsClientProps) {
  const [loading, setLoading] = useState(true)
  const [expenses, setExpenses] = useState<any[]>([])
  const [sales, setSales] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    end: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    fetchData()
  }, [businessId, dateRange])

  const fetchData = async () => {
    setLoading(true)
    const supabase = createClient()

    try {
      const [expensesData, salesData, productsData, customersData] = await Promise.all([
        supabase
          .from('expenses')
          .select('*')
          .eq('business_id', businessId)
          .gte('date', dateRange.start)
          .lte('date', dateRange.end),
        supabase
          .from('sales')
          .select('*')
          .eq('business_id', businessId)
          .gte('date', dateRange.start)
          .lte('date', dateRange.end),
        supabase
          .from('products')
          .select('*')
          .eq('business_id', businessId),
        supabase
          .from('customers')
          .select('*')
          .eq('business_id', businessId),
      ])

      if (expensesData.data) setExpenses(expensesData.data)
      if (salesData.data) setSales(salesData.data)
      if (productsData.data) setProducts(productsData.data)
      if (customersData.data) setCustomers(customersData.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      alert('No data to export')
      return
    }

    const headers = Object.keys(data[0])
    const csv = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header]
            if (typeof value === 'string' && value.includes(',')) {
              return `"${value}"`
            }
            return value
          })
          .join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const totalSales = calculateTotalSales(sales)
  const totalExpenses = calculateTotalExpenses(expenses)
  const profit = calculateProfit(totalSales, totalExpenses)
  const profitMargin = calculateProfitMargin(profit, totalSales)

  const expensesByCategory = expenses.reduce((acc: any, exp) => {
    const category = exp.category
    if (!acc[category]) acc[category] = 0
    acc[category] += exp.amount
    return acc
  }, {})

  const topCustomers = sales
    .reduce((acc: any, sale) => {
      const customerId = sale.customer_id || 'Walk-in'
      if (!acc[customerId]) acc[customerId] = 0
      acc[customerId] += sale.total_amount
      return acc
    }, {})
    .entries()
    .map(([id, amount]) => {
      const customer = customers.find((c) => c.id === id)
      return {
        name: customer?.name || id,
        amount,
      }
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)

  const topProducts = products
    .map((p) => {
      const productSales = sales.filter((s) => s.product_id === p.id)
      const totalQuantity = productSales.reduce((sum, s) => sum + s.quantity, 0)
      const totalRevenue = productSales.reduce((sum, s) => sum + s.total_amount, 0)
      return {
        ...p,
        totalQuantity,
        totalRevenue,
      }
    })
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, 5)

  return (
    <DashboardLayout businessName={businessName}>
      <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
              <p className="text-gray-600 mt-1">View and export business analytics</p>
            </div>

            <div className="flex gap-4">
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="mt-2 text-gray-600">Loading reports...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Summary Report */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                  <p className="text-sm font-medium text-gray-600 mb-2">Total Sales</p>
                  <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalSales, 'USD')}</p>
                  <p className="text-xs text-gray-500 mt-2">{sales.length} transactions</p>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                  <p className="text-sm font-medium text-gray-600 mb-2">Total Expenses</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(totalExpenses, 'USD')}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">{expenses.length} transactions</p>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                  <p className="text-sm font-medium text-gray-600 mb-2">Profit</p>
                  <p
                    className={`text-3xl font-bold ${
                      profit >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {formatCurrency(profit, 'USD')}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {profit >= 0 ? 'Positive' : 'Negative'}
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                  <p className="text-sm font-medium text-gray-600 mb-2">Profit Margin</p>
                  <p className="text-3xl font-bold text-gray-900">{profitMargin.toFixed(2)}%</p>
                  <p className="text-xs text-gray-500 mt-2">Margin ratio</p>
                </div>
              </div>

              {/* Expenses by Category */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Expenses by Category</h3>
                  <Button
                    onClick={() =>
                      exportToCSV(
                        Object.entries(expensesByCategory).map(([category, amount]) => ({
                          category,
                          amount,
                        })),
                        'expenses-by-category'
                      )
                    }
                    className="text-emerald-600 hover:text-emerald-700 text-sm"
                    variant="ghost"
                  >
                    Export
                  </Button>
                </div>

                {Object.keys(expensesByCategory).length === 0 ? (
                  <p className="text-gray-600">No expenses data for this period</p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(expensesByCategory)
                      .sort(([, a]: any, [, b]: any) => b - a)
                      .map(([category, amount]: any) => (
                        <div key={category} className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{category}</span>
                          <span className="text-sm font-medium text-gray-900">
                            {formatCurrency(amount, 'USD')}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Top Customers */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Top 5 Customers</h3>
                  <Button
                    onClick={() => exportToCSV(topCustomers, 'top-customers')}
                    className="text-emerald-600 hover:text-emerald-700 text-sm"
                    variant="ghost"
                  >
                    Export
                  </Button>
                </div>

                {topCustomers.length === 0 ? (
                  <p className="text-gray-600">No sales data for this period</p>
                ) : (
                  <div className="space-y-2">
                    {topCustomers.map((customer, index) => (
                      <div
                        key={customer.name}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-600">#{index + 1}</span>
                          <span className="text-sm text-gray-900">{customer.name}</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(customer.amount, 'USD')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Top Products */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Top 5 Products</h3>
                  <Button
                    onClick={() =>
                      exportToCSV(
                        topProducts.map((p) => ({
                          name: p.name,
                          quantity: p.totalQuantity,
                          revenue: p.totalRevenue,
                        })),
                        'top-products'
                      )
                    }
                    className="text-emerald-600 hover:text-emerald-700 text-sm"
                    variant="ghost"
                  >
                    Export
                  </Button>
                </div>

                {topProducts.length === 0 ? (
                  <p className="text-gray-600">No product sales data for this period</p>
                ) : (
                  <div className="space-y-2">
                    {topProducts.map((product, index) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-medium text-gray-900">
                            #{index + 1} {product.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {product.totalQuantity} units sold
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(product.totalRevenue, 'USD')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Export Options */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Export Data</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    onClick={() => exportToCSV(sales, 'sales-data')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Export Sales ({sales.length} records)
                  </Button>
                  <Button
                    onClick={() => exportToCSV(expenses, 'expenses-data')}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    Export Expenses ({expenses.length} records)
                  </Button>
                </div>
              </div>
            </div>
          )}
      </div>
    </DashboardLayout>
  )
}
