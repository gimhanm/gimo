'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Search, BarChart3, Receipt, Package, TrendingUp, Users, Truck, Calculator, FileText, Settings, ArrowRight } from 'lucide-react'

interface CommandItem {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  href: string
  keywords: string[]
}

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const router = useRouter()

  const commands: CommandItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      description: 'View your business overview',
      icon: <BarChart3 size={20} />,
      href: '/dashboard',
      keywords: ['home', 'overview', 'dashboard'],
    },
    {
      id: 'expenses',
      label: 'Expenses',
      description: 'Manage business expenses',
      icon: <Receipt size={20} />,
      href: '/dashboard/expenses',
      keywords: ['expenses', 'costs', 'spending'],
    },
    {
      id: 'products',
      label: 'Products',
      description: 'Manage your products',
      icon: <Package size={20} />,
      href: '/dashboard/products',
      keywords: ['products', 'inventory', 'items'],
    },
    {
      id: 'sales',
      label: 'Sales',
      description: 'Record and manage sales',
      icon: <TrendingUp size={20} />,
      href: '/dashboard/sales',
      keywords: ['sales', 'transactions', 'invoices'],
    },
    {
      id: 'customers',
      label: 'Customers',
      description: 'Manage your customers',
      icon: <Users size={20} />,
      href: '/dashboard/customers',
      keywords: ['customers', 'clients', 'contacts'],
    },
    {
      id: 'suppliers',
      label: 'Suppliers',
      description: 'Manage suppliers',
      icon: <Truck size={20} />,
      href: '/dashboard/suppliers',
      keywords: ['suppliers', 'vendors', 'partners'],
    },
    {
      id: 'calculators',
      label: 'Calculators',
      description: 'Business calculations',
      icon: <Calculator size={20} />,
      href: '/dashboard/calculators',
      keywords: ['calculators', 'profit', 'cost', 'price'],
    },
    {
      id: 'reports',
      label: 'Reports',
      description: 'View reports and analytics',
      icon: <FileText size={20} />,
      href: '/dashboard/reports',
      keywords: ['reports', 'analytics', 'export'],
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Business settings',
      icon: <Settings size={20} />,
      href: '/dashboard/settings',
      keywords: ['settings', 'configuration', 'preferences'],
    },
  ]

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsOpen(!isOpen)
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [isOpen])

  const filteredCommands = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(search.toLowerCase()) ||
    cmd.description.toLowerCase().includes(search.toLowerCase()) ||
    cmd.keywords.some((k) => k.includes(search.toLowerCase()))
  )

  const handleSelect = (href: string) => {
    router.push(href)
    setIsOpen(false)
    setSearch('')
  }

  return (
    <>
      {/* Command Palette Trigger */}
      <motion.button
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-8 right-8 p-3 bg-emerald-600 text-white rounded-full shadow-lg hover:shadow-xl transition-shadow z-30"
        title="Press Cmd/Ctrl + K to search"
      >
        <Search size={20} />
      </motion.button>

      {/* Modal Backdrop */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
        />
      )}

      {/* Command Palette */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl z-50"
        >
          <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-200">
            {/* Search Input */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-3 text-gray-600">
                <Search size={20} />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search commands..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent outline-none text-lg placeholder-gray-400"
                />
              </div>
            </div>

            {/* Commands List */}
            <div className="max-h-96 overflow-y-auto">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((cmd) => (
                  <motion.button
                    key={cmd.id}
                    onClick={() => handleSelect(cmd.href)}
                    whileHover={{ backgroundColor: '#f0fdf4' }}
                    className="w-full px-4 py-3 flex items-center gap-3 border-b border-gray-100 last:border-b-0 text-left hover:bg-green-50 transition-colors"
                  >
                    <div className="text-gray-700">{cmd.icon}</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{cmd.label}</p>
                      <p className="text-sm text-gray-500">{cmd.description}</p>
                    </div>
                    <ArrowRight size={16} className="text-gray-400" />
                  </motion.button>
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">No commands found</div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
              <span>Cmd/Ctrl + K to toggle</span>
              <span>Press ESC to close</span>
            </div>
          </div>
        </motion.div>
      )}
    </>
  )
}
