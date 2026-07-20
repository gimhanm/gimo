'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import DashboardLayout from '@/components/layout/dashboard-layout'
import { formatCurrency, formatDate } from '@/lib/utils/calculations'

interface Sale {
  id: string
  product_id: string
  quantity: number
  unit_price: number
  total_amount: number
  customer_id: string
  date: string
  product_name?: string
  customer_name?: string
}

interface Product {
  id: string
  name: string
  selling_price: number
}

interface Customer {
  id: string
  name: string
}

interface SalesClientProps {
  businessId: string
  businessName: string
}

export default function SalesClient({ businessId, businessName }: SalesClientProps) {
  const [sales, setSales] = useState<Sale[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    product_id: '',
    customer_id: '',
    quantity: '',
    unit_price: '',
    date: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    fetchData()
  }, [businessId])

  const fetchData = async () => {
    setLoading(true)
    const supabase = createClient()

    try {
      const [salesData, productsData, customersData] = await Promise.all([
        supabase
          .from('sales')
          .select('*')
          .eq('business_id', businessId)
          .order('date', { ascending: false }),
        supabase
          .from('products')
          .select('id, name, selling_price')
          .eq('business_id', businessId),
        supabase
          .from('customers')
          .select('id, name')
          .eq('business_id', businessId),
      ])

      if (salesData.data) {
        setSales(salesData.data)
      }
      if (productsData.data) {
        setProducts(productsData.data)
      }
      if (customersData.data) {
        setCustomers(customersData.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()

    if (!formData.product_id || !formData.quantity || !formData.unit_price) {
      alert('Please fill in all required fields')
      return
    }

    const totalAmount = parseFloat(formData.quantity) * parseFloat(formData.unit_price)

    try {
      if (editingId) {
        const { error } = await supabase
          .from('sales')
          .update({
            product_id: formData.product_id,
            customer_id: formData.customer_id || null,
            quantity: parseInt(formData.quantity),
            unit_price: parseFloat(formData.unit_price),
            total_amount: totalAmount,
            date: formData.date,
          })
          .eq('id', editingId)

        if (error) throw error
        setEditingId(null)
      } else {
        const { error } = await supabase.from('sales').insert([
          {
            business_id: businessId,
            product_id: formData.product_id,
            customer_id: formData.customer_id || null,
            quantity: parseInt(formData.quantity),
            unit_price: parseFloat(formData.unit_price),
            total_amount: totalAmount,
            date: formData.date,
          },
        ])

        if (error) throw error
      }

      setFormData({
        product_id: '',
        customer_id: '',
        quantity: '',
        unit_price: '',
        date: new Date().toISOString().split('T')[0],
      })
      setShowForm(false)
      await fetchData()
    } catch (error) {
      console.error('Error adding/updating sale:', error)
      alert('Error adding/updating sale')
    }
  }

  const handleEdit = (sale: Sale) => {
    setFormData({
      product_id: sale.product_id,
      customer_id: sale.customer_id,
      quantity: sale.quantity.toString(),
      unit_price: sale.unit_price.toString(),
      date: sale.date,
    })
    setEditingId(sale.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sale?')) return

    const supabase = createClient()

    try {
      const { error } = await supabase.from('sales').delete().eq('id', id)

      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Error deleting sale:', error)
      alert('Error deleting sale')
    }
  }

  const totalSales = sales.reduce((sum, sale) => sum + sale.total_amount, 0)

  const getProductName = (productId: string) => {
    return products.find((p) => p.id === productId)?.name || 'Unknown'
  }

  const getCustomerName = (customerId: string) => {
    return customerId ? customers.find((c) => c.id === customerId)?.name || 'Walk-in' : 'Walk-in'
  }

  return (
    <DashboardLayout businessName={businessName}>
      <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Sales</h2>
              <p className="text-gray-600 mt-1">
                Total Sales: {formatCurrency(totalSales, 'USD')} | {sales.length} transactions
              </p>
            </div>
            <Button
              onClick={() => {
                setShowForm(!showForm)
                setEditingId(null)
                setFormData({
                  product_id: '',
                  customer_id: '',
                  quantity: '',
                  unit_price: '',
                  date: new Date().toISOString().split('T')[0],
                })
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {showForm ? 'Cancel' : 'Add Sale'}
            </Button>
          </div>

          {showForm && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                {editingId ? 'Edit Sale' : 'Add New Sale'}
              </h3>
              <form onSubmit={handleAddOrUpdate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Product *</Label>
                    <select
                      value={formData.product_id}
                      onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    >
                      <option value="">Select product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Customer</Label>
                    <select
                      value={formData.customer_id}
                      onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    >
                      <option value="">Walk-in Customer</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Quantity *</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Unit Price *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.unit_price}
                      onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Date *</Label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Total</Label>
                    <Input
                      type="text"
                      disabled
                      value={
                        formData.quantity && formData.unit_price
                          ? formatCurrency(
                              parseFloat(formData.quantity) * parseFloat(formData.unit_price),
                              'USD'
                            )
                          : formatCurrency(0, 'USD')
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {editingId ? 'Update Sale' : 'Add Sale'}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="mt-2 text-gray-600">Loading sales...</p>
              </div>
            </div>
          ) : sales.length === 0 ? (
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-12 text-center">
              <p className="text-gray-600">No sales found. Add one to get started.</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Unit Price
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Total
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-600">{formatDate(sale.date)}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {getProductName(sale.product_id)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getCustomerName(sale.customer_id)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{sale.quantity}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatCurrency(sale.unit_price, 'USD')}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(sale.total_amount, 'USD')}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button
                          onClick={() => handleEdit(sale)}
                          className="text-emerald-600 hover:text-emerald-700 text-sm"
                          variant="ghost"
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDelete(sale.id)}
                          className="text-red-600 hover:text-red-700 text-sm"
                          variant="ghost"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </DashboardLayout>
  )
}
