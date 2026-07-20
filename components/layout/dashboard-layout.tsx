'use client'

import Sidebar from './sidebar'
import Header from './header'
import CommandPalette from './command-palette'

interface DashboardLayoutProps {
  businessName: string
  children: React.ReactNode
}

export default function DashboardLayout({ businessName, children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar businessName={businessName} />
      <CommandPalette />

      <div className="lg:ml-64">
        <Header businessName={businessName} />
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
