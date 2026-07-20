'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import DashboardLayout from '@/components/layout/dashboard-layout'
import { formatCurrency, calculateProductProfit, calculateProductMargin } from '@/lib/utils/calculations'

interface Product {
  id: string
  name: string
  description: string
  cost_price: number
  selling_price: number
  quantity_in_stock: number
  sku: string
}

interface ProductsClientProps {
  businessId: string
  businessName: string
}

export default function ProductsClient({ businessId, businessName }: ProductsClientProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cost_price: '',
    selling_price: '',
    quantity_in_stock: '',
    sku: '',
  })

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
        .order('name', { ascending: true })

      if (data) {
        setProducts(data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()

    if (!formData.name || !formData.cost_price || !formData.selling_price) {
      alert('Please fill in all required fields')
      return
    }

    try {
      if (editingId) {
        const { error } = await supabase
          .from('products')
          .update({
            name: formData.name,
            description: formData.description,
            cost_price: parseFloat(formData.cost_price),
            selling_price: parseFloat(formData.selling_price),
            quantity_in_stock: parseInt(formData.quantity_in_stock) || 0,
            sku: formData.sku,
          })
          .eq('id', editingId)

        if (error) throw error
        setEditingId(null)
      } else {
        const { error } = await supabase.from('products').insert([
          {
            business_id: businessId,
            name: formData.name,
            description: formData.description,
            cost_price: parseFloat(formData.cost_price),
            selling_price: parseFloat(formData.selling_price),
            quantity_in_stock: parseInt(formData.quantity_in_stock) || 0,
            sku: formData.sku,
          },
        ])

        if (error) throw error
      }

      setFormData({
        name: '',
        description: '',
        cost_price: '',
        selling_price: '',
        quantity_in_stock: '',
        sku: '',
      })
      setShowForm(false)
      await fetchProducts()
    } catch (error) {
      console.error('Error adding/updating product:', error)
      alert('Error adding/updating product')
    }
  }

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      cost_price: product.cost_price.toString(),
      selling_price: product.selling_price.toString(),
      quantity_in_stock: product.quantity_in_stock.toString(),
      sku: product.sku || '',
    })
    setEditingId(product.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    const supabase = createClient()

    try {
      const { error } = await supabase.from('products').delete().eq('id', id)

      if (error) throw error
      await fetchProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Error deleting product')
    }
  }

  const totalValue = products.reduce(
    (sum, p) => sum + p.cost_price * p.quantity_in_stock,
    0
  )

  return (
    <DashboardLayout businessName={businessName}>
      <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Products</h2>
              <p className="text-gray-600 mt-1">
                Total: {products.length} products | Inventory Value: {formatCurrency(totalValue, 'USD')}
              </p>
            </div>
            <Button
              onClick={() => {
                setShowForm(!showForm)
                setEditingId(null)
                setFormData({
                  name: '',
                  description: '',
                  cost_price: '',
                  selling_price: '',
                  quantity_in_stock: '',
                  sku: '',
                })
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {showForm ? 'Cancel' : 'Add Product'}
            </Button>
          </div>

          {showForm && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <form onSubmit={handleAddOrUpdate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Product Name *</Label>
                    <Input
                      type="text"
                      placeholder="Product name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">SKU</Label>
                    <Input
                      type="text"
                      placeholder="SKU"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Cost Price *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.cost_price}
                      onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Selling Price *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.selling_price}
                      onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Quantity in Stock</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={formData.quantity_in_stock}
                      onChange={(e) => setFormData({ ...formData, quantity_in_stock: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-medium">Description</Label>
                    <Input
                      type="text"
                      placeholder="Product description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {editingId ? 'Update Product' : 'Add Product'}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="mt-2 text-gray-600">Loading products...</p>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-12 text-center">
              <p className="text-gray-600">No products found. Add one to get started.</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      SKU
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Cost Price
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Selling Price
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Profit/Unit
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                      Margin %
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{product.sku || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatCurrency(product.cost_price, 'USD')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatCurrency(product.selling_price, 'USD')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            product.quantity_in_stock === 0
                              ? 'bg-red-50 text-red-700'
                              : product.quantity_in_stock < 5
                              ? 'bg-yellow-50 text-yellow-700'
                              : 'bg-green-50 text-green-700'
                          }`}
                        >
                          {product.quantity_in_stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatCurrency(product.selling_price - product.cost_price, 'USD')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {calculateProductMargin(product).toFixed(2)}%
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button
                          onClick={() => handleEdit(product)}
                          className="text-emerald-600 hover:text-emerald-700 text-sm"
                          variant="ghost"
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDelete(product.id)}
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
