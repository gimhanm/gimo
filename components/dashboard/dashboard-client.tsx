'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import Sidebar from '@/components/layout/sidebar'
import Header from '@/components/layout/header'
import CommandPalette from '@/components/layout/command-palette'
import DashboardMetrics from '@/components/dashboard/dashboard-metrics'
import DashboardCharts from '@/components/dashboard/dashboard-charts'
import {
  calculateTotalExpenses,
  calculateTotalSales,
  calculateProfit,
  calculateProfitMargin,
  calculateInventorySalesValue,
} from '@/lib/utils/calculations'

interface DashboardClientProps {
  businessId: string
  businessName: string
  businessCurrency: string
}

export default function DashboardClient({
  businessId,
  businessName,
  businessCurrency,
}: DashboardClientProps) {
  const [loading, setLoading] = useState(true)
  const [expenses, setExpenses] = useState<any[]>([])
  const [sales, setSales] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const supabase = createClient()

      try {
        const [expensesData, salesData, productsData, customersData] = await Promise.all([
          supabase
            .from('expenses')
            .select('*')
            .eq('business_id', businessId)
            .order('date', { ascending: false }),
          supabase
            .from('sales')
            .select('*')
            .eq('business_id', businessId)
            .order('date', { ascending: false }),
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
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [businessId])

  const totalExpenses = calculateTotalExpenses(expenses)
  const totalSales = calculateTotalSales(sales)
  const profit = calculateProfit(totalSales, totalExpenses)
  const profitMargin = calculateProfitMargin(profit, totalSales)
  const inventoryValue = calculateInventorySalesValue(products)

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar businessName={businessName} />
      <CommandPalette />

      <div className="lg:ml-64">
        <Header businessName={businessName} />

        <main className="p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="mt-2 text-gray-600">Loading dashboard...</p>
              </div>
            </div>
          ) : (
            <>
              <DashboardMetrics
                totalSales={totalSales}
                totalExpenses={totalExpenses}
                profit={profit}
                profitMargin={profitMargin}
                inventoryValue={inventoryValue}
                productCount={products.length}
                customerCount={customers.length}
                currency={businessCurrency}
              />

              <div className="mt-8">
                <DashboardCharts
                  expenses={expenses}
                  sales={sales}
                  products={products}
                  currency={businessCurrency}
                />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
