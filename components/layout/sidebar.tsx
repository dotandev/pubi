'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/lib/store'
import {
  LayoutDashboard,
  FileText,
  Calendar,
  BarChart3,
  Mail,
  Settings,
  Users,
  TrendingUp,
  Clock,
  Send,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'Articles',
    icon: FileText,
    children: [
      { name: 'All Articles', href: '/articles' },
      { name: 'Published', href: '/articles/published' },
      { name: 'Scheduled', href: '/articles/scheduled' },
      { name: 'Drafts', href: '/articles/drafts' },
    ],
  },
  {
    name: 'Publishing',
    icon: Calendar,
    children: [
      { name: 'Schedule', href: '/schedule' },
      { name: 'Upcoming', href: '/schedule/upcoming' },
      { name: 'Published', href: '/schedule/published' },
    ],
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
  },
  {
    name: 'Newsletters',
    icon: Mail,
    children: [
      { name: 'All Newsletters', href: '/newsletters' },
      { name: 'Create Newsletter', href: '/newsletters/create' },
      { name: 'Sent', href: '/newsletters/sent' },
      { name: 'Scheduled', href: '/newsletters/scheduled' },
    ],
  },
  {
    name: 'Performance',
    href: '/performance',
    icon: TrendingUp,
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const [expandedItems, setExpandedItems] = useState<string[]>(['Articles', 'Publishing', 'Newsletters'])

  const toggleExpanded = (name: string) => {
    setExpandedItems(prev =>
      prev.includes(name)
        ? prev.filter(item => item !== name)
        : [...prev, name]
    )
  }

  return (
    <div className={cn(
      "flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300",
      sidebarCollapsed ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!sidebarCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-semibold text-gray-900">Pubi Publisher</span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-1 rounded-md hover:bg-gray-100 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navigation.map((item) => {
          if (item.children) {
            const isExpanded = expandedItems.includes(item.name)
            return (
              <div key={item.name}>
                <button
                  onClick={() => !sidebarCollapsed && toggleExpanded(item.name)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className="w-5 h-5" />
                    {!sidebarCollapsed && <span>{item.name}</span>}
                  </div>
                  {!sidebarCollapsed && (
                    <ChevronRight className={cn(
                      "w-4 h-4 transition-transform",
                      isExpanded && "rotate-90"
                    )} />
                  )}
                </button>
                
                {!sidebarCollapsed && isExpanded && (
                  <div className="ml-8 mt-2 space-y-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "block px-3 py-2 text-sm rounded-md transition-colors",
                          pathname === child.href
                            ? "bg-purple-50 text-purple-700 font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                pathname === item.href
                  ? "bg-purple-50 text-purple-700"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <item.icon className="w-5 h-5" />
              {!sidebarCollapsed && <span>{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Quick Stats */}
      {!sidebarCollapsed && (
        <div className="p-4 border-t border-gray-200">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Published Today</span>
              <span className="font-medium text-green-600">8</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Scheduled</span>
              <span className="font-medium text-blue-600">12</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Total Views</span>
              <span className="font-medium">45.2K</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}