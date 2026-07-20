import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from '@/components/dashboard/dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get user's first business
  const { data: business, error: businessError } = await supabase
    .from('businesses')
    .select('*')
    .eq('user_id', user.id)
    .limit(1)
    .single()

  if (businessError || !business) {
    redirect('/auth/login')
  }

  return (
    <DashboardClient
      businessId={business.id}
      businessName={business.name}
      businessCurrency={business.currency}
    />
  )
}
