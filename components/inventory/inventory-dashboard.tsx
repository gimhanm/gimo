'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { AlertTriangle, TrendingDown, Package, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/lib/utils/calculations'

interface Product {
  id: string
  name: string
  quantity_in_stock: number
  cost_price: number
  selling_price: number
}

interface InventoryDashboardProps {
  businessId: string
}

export default function InventoryDashboard({ businessId }: InventoryDashboardProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [businessId])

  const fetchProducts = async () => {
    setLoading(true)
    const supabase = createClient()

    try {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('business_id', businessId)
        .order('quantity_in_stock', { ascending: true })

      if (data) {
        setProducts(data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const lowStockProducts = products.filter((p) => p.quantity_in_stock < 10)
  const outOfStockProducts = products.filter((p) => p.quantity_in_stock === 0)
  const totalInventoryValue = products.reduce((sum, p) => sum + p.quantity_in_stock * p.cost_price, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Products</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{products.length}</p>
            </div>
            <Package size={40} className="text-emerald-100" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Inventory Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {formatCurrency(totalInventoryValue, 'LKR')}
              </p>
            </div>
            <DollarSign size={40} className="text-blue-100" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Low Stock</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{lowStockProducts.length}</p>
            </div>
            <TrendingDown size={40} className="text-yellow-100" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Out of Stock</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{outOfStockProducts.length}</p>
            </div>
            <AlertTriangle size={40} className="text-red-100" />
          </div>
        </motion.div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-6"
        >
          <div className="flex items-start gap-4">
            <AlertTriangle size={24} className="text-yellow-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900">Low Stock Alert</h3>
              <p className="text-yellow-800 text-sm mt-1">
                {lowStockProducts.length} product{lowStockProducts.length > 1 ? 's' : ''} with low stock
                levels need reordering:
              </p>
              <ul className="mt-3 space-y-2">
                {lowStockProducts.map((product) => (
                  <li key={product.id} className="text-sm text-yellow-800">
                    <span className="font-medium">{product.name}</span> - Only {product.quantity_in_stock} units
                    remaining
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Out of Stock Alert */}
      {outOfStockProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-6"
        >
          <div className="flex items-start gap-4">
            <AlertTriangle size={24} className="text-red-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900">Out of Stock</h3>
              <p className="text-red-800 text-sm mt-1">
                {outOfStockProducts.length} product{outOfStockProducts.length > 1 ? 's' : ''} are out of stock:
              </p>
              <ul className="mt-3 space-y-2">
                {outOfStockProducts.map((product) => (
                  <li key={product.id} className="text-sm text-red-800">
                    <span className="font-medium">{product.name}</span> - No units available
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Inventory Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Product</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Stock Level</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Cost Price</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Inventory Value</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products.map((product) => {
              let statusColor = 'bg-green-100 text-green-800'
              let statusText = 'In Stock'

              if (product.quantity_in_stock === 0) {
                statusColor = 'bg-red-100 text-red-800'
                statusText = 'Out of Stock'
              } else if (product.quantity_in_stock < 10) {
                statusColor = 'bg-yellow-100 text-yellow-800'
                statusText = 'Low Stock'
              }

              const inventoryValue = product.quantity_in_stock * product.cost_price

              return (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.quantity_in_stock} units</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatCurrency(product.cost_price, 'LKR')}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {formatCurrency(inventoryValue, 'LKR')}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                      {statusText}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
