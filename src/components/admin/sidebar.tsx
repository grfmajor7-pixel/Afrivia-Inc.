'use client'

import { useEffect, useState } from 'react'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  LayoutDashboard, 
  FileText, 
  Building2, 
  GraduationCap, 
  ClipboardList, 
  Users, 
  Settings, 
  BarChart3,
  CreditCard,
  Calendar,
  Newspaper,
  Image as ImageIcon,
  Shield,
  Bell,
  FileEdit
} from 'lucide-react'

const navItems = [
  {
    title: 'Overview',
    href: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Website Content',
    href: '/admin/content',
    icon: FileEdit,
  },
  {
    title: 'Ventures',
    href: '/admin/ventures',
    icon: Building2,
  },
  {
    title: 'Programs',
    href: '/admin/programs',
    icon: GraduationCap,
  },
  {
    title: 'Form Builder',
    href: '/admin/forms',
    icon: ClipboardList,
  },
  {
    title: 'Applications',
    href: '/admin/applications',
    icon: FileText,
  },
  {
    title: 'Finance',
    href: '/admin/finance',
    icon: CreditCard,
  },
  {
    title: 'Scheduling',
    href: '/admin/scheduling',
    icon: Calendar,
  },
  {
    title: 'Events',
    href: '/admin/events',
    icon: Calendar,
  },
  {
    title: 'News & Articles',
    href: '/admin/news',
    icon: Newspaper,
  },
  {
    title: 'Media Library',
    href: '/admin/media',
    icon: ImageIcon,
  },
  {
    title: 'Users & Roles',
    href: '/admin/users',
    icon: Users,
  },
  {
    title: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
  },
  {
    title: 'Notifications',
    href: '/admin/notifications',
    icon: Bell,
  },
  {
    title: 'Settings',
    href: '/admin/settings',
    icon: Settings,
  },
]

interface AdminSidebarProps {
  className?: string
}

export function AdminSidebar({ className, onNavigate }: AdminSidebarProps & { onNavigate?: () => void }) {
  const pathname = usePathname()
  const [access, setAccess] = useState<{ admin: boolean; permissions: string[] }>({ admin: false, permissions: [] })
  useEffect(() => {
    fetch('/api/me').then(r => (r.ok ? r.json() : null)).then(d => d && setAccess(d)).catch(() => {})
  }, [])
  const needs: Record<string, string> = { content: 'content.view', ventures: 'ventures.view', programs: 'programs.view', events: 'events.view', news: 'news.view', users: 'users.view' }
  const visible = navItems.filter(item => {
    const section = item.href.split('/')[2]
    return section === 'dashboard' || access.admin || access.permissions.includes(needs[section])
  })

  return (
    <div className={cn('flex h-full flex-col border-r bg-background', className)}>
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/admin/dashboard" className="flex items-center space-x-2">
          <Image src="/afrivia-logo.png" alt="AFRIVIA logo" width={44} height={43} />
          <span className="font-bold">AFRIVIA Admin</span>
        </Link>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {visible.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                onClick={onNavigate}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="border-t p-4">
        <Button variant="ghost" className="w-full justify-start" asChild>
          <Link href="/">
            <Shield className="mr-2 h-4 w-4" />
            Back to Website
          </Link>
        </Button>
      </div>
    </div>
  )
}
