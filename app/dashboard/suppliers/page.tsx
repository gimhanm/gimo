import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SuppliersClient from '@/components/suppliers/suppliers-client'

export default async function SuppliersPage() {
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

  return <SuppliersClient businessId={business.id} businessName={business.name} />
}
