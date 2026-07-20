'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

interface DashboardNavProps {
  businessName: string
}

export default function DashboardNav({ businessName }: DashboardNavProps) {
  const pathname = usePathname()
  const supabase = createClient()

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/dashboard/expenses', label: 'Expenses', icon: '💸' },
    { href: '/dashboard/products', label: 'Products', icon: '📦' },
    { href: '/dashboard/sales', label: 'Sales', icon: '💰' },
    { href: '/dashboard/customers', label: 'Customers', icon: '👥' },
    { href: '/dashboard/suppliers', label: 'Suppliers', icon: '🏭' },
    { href: '/dashboard/calculators', label: 'Calculators', icon: '🧮' },
    { href: '/dashboard/reports', label: 'Reports', icon: '📈' },
  ]

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/auth/login'
  }

  return (
    <nav className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <div className="text-2xl font-bold text-emerald-600">GIMORA</div>
            </Link>

            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={pathname === link.href ? 'default' : 'ghost'}
                    className={`${
                      pathname === link.href
                        ? 'bg-emerald-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    } flex items-center space-x-1`}
                  >
                    <span>{link.icon}</span>
                    <span className="hidden sm:inline">{link.label}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900">{businessName}</p>
              <p className="text-xs text-gray-500">Business Owner</p>
            </div>

            <Button
              onClick={handleLogout}
              variant="outline"
              className="text-gray-700 border-gray-300 hover:bg-gray-50"
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden mt-4 grid grid-cols-4 gap-2">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Button
                variant={pathname === link.href ? 'default' : 'ghost'}
                className={`w-full text-xs ${
                  pathname === link.href
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{link.icon}</span>
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
