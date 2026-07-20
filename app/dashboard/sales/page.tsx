import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SalesClient from '@/components/sales/sales-client'

export default async function SalesPage() {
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

  return <SalesClient businessId={business.id} businessName={business.name} />
}
