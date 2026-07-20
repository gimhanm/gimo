import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CalculatorsClient from '@/components/calculators/calculators-client'

export default async function CalculatorsPage() {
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

  return <CalculatorsClient businessId={business.id} businessName={business.name} />
}
