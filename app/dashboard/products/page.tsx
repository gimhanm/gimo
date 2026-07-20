import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProductsClient from '@/components/products/products-client'

export default async function ProductsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: business, error: businessError } = await supabase
    .from('businesses')
    .select('*')
    .eq('user_id', user.id)
    .limit(1)
    .single()

  if (businessError || !business) {
    redirect('/auth/login')
  }

  return <ProductsClient businessId={business.id} businessName={business.name} />
}
