'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import DashboardLayout from '@/components/layout/dashboard-layout'
import { formatCurrency, formatPercentage } from '@/lib/utils/calculations'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Target, PieChart } from 'lucide-react'

interface CalculatorsClientProps {
  businessId: string
  businessName: string
}

export default function CalculatorsClient({
  businessId,
  businessName,
}: CalculatorsClientProps) {
  const [activeTab, setActiveTab] = useState<'production' | 'selling' | 'profit'>('production')

  // Production Cost Calculator
  const [productionInput, setProductionInput] = useState({
    totalCost: '',
    quantity: '',
  })

  const productionResult = useMemo(() => {
    if (productionInput.totalCost && productionInput.quantity) {
      const costPerUnit = parseFloat(productionInput.totalCost) / parseFloat(productionInput.quantity)
      return costPerUnit
    }
    return null
  }, [productionInput])

  // Selling Price Calculator
  const [sellingInput, setSellingInput] = useState({
    costPerUnit: '',
    profitPercentage: 20,
  })

  const [presetProfit, setPresetProfit] = useState(20)

  const sellingResult = useMemo(() => {
    const cost = parseFloat(sellingInput.costPerUnit) || 0
    const profitPercent = parseFloat(sellingInput.profitPercentage.toString()) || 0

    if (cost > 0) {
      const profitAmount = (cost * profitPercent) / 100
      const sellingPrice = cost + profitAmount
      const marginPercent = (profitAmount / sellingPrice) * 100

      return {
        profitAmount,
        sellingPrice,
        marginPercent,
      }
    }
    return null
  }, [sellingInput])

  // Profit Analysis
  const [profitInput, setProfitInput] = useState({
    revenue: '',
    costOfGoods: '',
    operatingExpenses: '',
  })

  const profitResult = useMemo(() => {
    if (profitInput.revenue && profitInput.costOfGoods) {
      const revenue = parseFloat(profitInput.revenue)
      const cogs = parseFloat(profitInput.costOfGoods)
      const opex = parseFloat(profitInput.operatingExpenses) || 0

      const grossProfit = revenue - cogs
      const netProfit = grossProfit - opex
      const grossMargin = (grossProfit / revenue) * 100
      const netMargin = (netProfit / revenue) * 100

      return {
        revenue,
        cogs,
        opex,
        grossProfit,
        netProfit,
        grossMargin,
        netMargin,
      }
    }
    return null
  }, [profitInput])

  const calculators = [
    {
      id: 'production',
      name: 'Production Cost',
      icon: BarChart3,
      description: 'Calculate cost per unit from total production cost',
    },
    {
      id: 'selling',
      name: 'Selling Price',
      icon: TrendingUp,
      description: 'Calculate selling price based on cost and profit margin',
    },
    {
      id: 'profit',
      name: 'Profit Analysis',
      icon: PieChart,
      description: 'Analyze gross and net profit margins',
    },
  ]

  return (
    <DashboardLayout businessName={businessName}>
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Business Calculators</h1>
          <p className="text-gray-600 mt-2">Advanced financial calculators for business decisions</p>
        </motion.div>

        {/* Calculator Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {calculators.map((calc) => {
            const Icon = calc.icon
            return (
              <motion.button
                key={calc.id}
                onClick={() => setActiveTab(calc.id as any)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === calc.id
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-emerald-300'
                }`}
              >
                <Icon size={20} />
                {calc.name}
              </motion.button>
            )
          })}
        </div>

        {/* Production Cost Calculator */}
        {activeTab === 'production' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Production Cost Calculator</h2>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Total Production Cost (LKR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter total cost"
                    value={productionInput.totalCost}
                    onChange={(e) =>
                      setProductionInput({ ...productionInput, totalCost: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Units Produced</Label>
                  <Input
                    type="number"
                    step="1"
                    placeholder="Enter quantity"
                    value={productionInput.quantity}
                    onChange={(e) =>
                      setProductionInput({ ...productionInput, quantity: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg"
                  />
                </div>
              </div>
            </div>

            {productionResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg shadow-sm border border-emerald-200 p-6 flex flex-col justify-center"
              >
                <p className="text-sm font-medium text-emerald-700 mb-2">Cost Per Unit</p>
                <motion.p
                  key={productionResult}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-4xl font-bold text-emerald-600 mb-4"
                >
                  {formatCurrency(productionResult, 'LKR')}
                </motion.p>
                <p className="text-emerald-700 text-sm">
                  {productionInput.quantity} units from {formatCurrency(parseFloat(productionInput.totalCost), 'LKR')}
                </p>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Selling Price Calculator */}
        {activeTab === 'selling' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Selling Price Calculator</h2>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Cost Per Unit (LKR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter cost price"
                    value={sellingInput.costPerUnit}
                    onChange={(e) =>
                      setSellingInput({ ...sellingInput, costPerUnit: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700 font-medium">Desired Profit Margin (%)</Label>
                    <span className="text-2xl font-bold text-emerald-600">{presetProfit}%</span>
                  </div>
                  <Input
                    type="range"
                    min="5"
                    max="100"
                    step="1"
                    value={presetProfit}
                    onChange={(e) => {
                      setPresetProfit(parseInt(e.target.value))
                      setSellingInput({
                        ...sellingInput,
                        profitPercentage: parseInt(e.target.value),
                      })
                    }}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500">Drag to adjust margin</p>
                </div>

                {/* Preset Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {[15, 20, 25, 30].map((percent) => (
                    <motion.button
                      key={percent}
                      onClick={() => {
                        setPresetProfit(percent)
                        setSellingInput({ ...sellingInput, profitPercentage: percent })
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`py-2 rounded-lg font-medium text-sm transition-all ${
                        presetProfit === percent
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {percent}%
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {sellingResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
                  <p className="text-sm font-medium text-blue-700 mb-2">Profit Per Unit</p>
                  <motion.p
                    key={sellingResult.profitAmount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="text-3xl font-bold text-blue-600"
                  >
                    {formatCurrency(sellingResult.profitAmount, 'LKR')}
                  </motion.p>
                </div>

                <div className="bg-emerald-50 rounded-lg border border-emerald-200 p-6">
                  <p className="text-sm font-medium text-emerald-700 mb-2">Selling Price</p>
                  <motion.p
                    key={sellingResult.sellingPrice}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="text-3xl font-bold text-emerald-600"
                  >
                    {formatCurrency(sellingResult.sellingPrice, 'LKR')}
                  </motion.p>
                  <p className="text-emerald-700 text-sm mt-2">
                    Profit Margin: {formatPercentage(sellingResult.marginPercent)}
                  </p>
                </div>

                <div className="bg-purple-50 rounded-lg border border-purple-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-700">Cost</p>
                      <p className="text-xl font-bold text-purple-600">
                        {formatCurrency(parseFloat(sellingInput.costPerUnit), 'LKR')}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-purple-600 font-medium">+</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-purple-700">Profit</p>
                      <p className="text-xl font-bold text-purple-600">
                        {formatCurrency(sellingResult.profitAmount, 'LKR')}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-purple-600 font-medium">=</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-purple-700">Price</p>
                      <p className="text-xl font-bold text-purple-600">
                        {formatCurrency(sellingResult.sellingPrice, 'LKR')}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Profit Analysis */}
        {activeTab === 'profit' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Profit Analysis</h2>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Total Revenue (LKR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter total revenue"
                    value={profitInput.revenue}
                    onChange={(e) => setProfitInput({ ...profitInput, revenue: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Cost of Goods (LKR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter COGS"
                    value={profitInput.costOfGoods}
                    onChange={(e) =>
                      setProfitInput({ ...profitInput, costOfGoods: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Operating Expenses (LKR)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter OpEx"
                    value={profitInput.operatingExpenses}
                    onChange={(e) =>
                      setProfitInput({ ...profitInput, operatingExpenses: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {profitResult && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
                  <p className="text-sm font-medium text-gray-600 mb-2">Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(profitResult.revenue, 'LKR')}</p>
                </div>

                <div className="bg-red-50 rounded-lg border border-red-200 p-6">
                  <p className="text-sm font-medium text-red-700 mb-2">Cost of Goods</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(profitResult.cogs, 'LKR')}</p>
                </div>

                <div className="bg-green-50 rounded-lg border border-green-200 p-6">
                  <p className="text-sm font-medium text-green-700 mb-2">Gross Profit</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(profitResult.grossProfit, 'LKR')}
                  </p>
                  <p className="text-green-700 text-sm mt-1">
                    Margin: {formatPercentage(profitResult.grossMargin)}
                  </p>
                </div>

                <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
                  <p className="text-sm font-medium text-blue-700 mb-2">Operating Expenses</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(profitResult.opex, 'LKR')}</p>
                </div>

                <div className="bg-emerald-50 rounded-lg border border-emerald-200 p-6">
                  <p className="text-sm font-medium text-emerald-700 mb-2">Net Profit</p>
                  <motion.p
                    key={profitResult.netProfit}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="text-3xl font-bold text-emerald-600"
                  >
                    {formatCurrency(profitResult.netProfit, 'LKR')}
                  </motion.p>
                  <p className="text-emerald-700 text-sm mt-1">
                    Margin: {formatPercentage(profitResult.netMargin)}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  )
}
