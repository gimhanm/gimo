'use server'

import { createClient } from '@/lib/supabase/server'

export async function createDefaultBusiness(userId: string) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('businesses')
      .insert([
        {
          user_id: userId,
          name: 'My Business',
          description: 'My first business',
          currency: 'USD',
        },
      ])
      .select()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error creating default business:', error)
    return { success: false, error }
  }
}

export async function getUserBusiness(userId: string) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('user_id', userId)
      .limit(1)
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error fetching user business:', error)
    return { success: false, error }
  }
}

export async function getBusinessDashboardData(businessId: string) {
  const supabase = await createClient()

  try {
    const [expenses, sales, products, customers] = await Promise.all([
      supabase
        .from('expenses')
        .select('amount, date')
        .eq('business_id', businessId),
      supabase
        .from('sales')
        .select('total_amount, date')
        .eq('business_id', businessId),
      supabase
        .from('products')
        .select('quantity_in_stock, selling_price, cost_price')
        .eq('business_id', businessId),
      supabase
        .from('customers')
        .select('id')
        .eq('business_id', businessId),
    ])

    return {
      success: true,
      expenses: expenses.data || [],
      sales: sales.data || [],
      products: products.data || [],
      customers: customers.data || [],
    }
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return { success: false, error }
  }
}
