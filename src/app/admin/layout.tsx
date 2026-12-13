'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowLeft, Menu } from 'lucide-react'
import { AdminSidebar } from '@/components/admin/sidebar'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

// Sign-in is enforced by src/middleware.ts.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const history = useRef<string[]>([])
  const [access, setAccess] = useState<{ admin: boolean; permissions: string[] }>()
  useEffect(() => {
    const h = history.current
    if (['/admin/login', '/admin/forgot', '/admin/reset'].includes(path)) { h.length = 0; return }
    if (h[h.length - 2] === path) h.pop()
    else if (h[h.length - 1] !== path) h.push(path)
    fetch('/api/me').then(r => (r.ok ? r.json() : null)).then(d => d && setAccess(d)).catch(() => {})
  }, [path])
  if (['/admin/login', '/admin/forgot', '/admin/reset'].includes(path)) return <>{children}</>
  const parts = path.split('/').filter(Boolean)
  const parent = parts.length > 2 ? '/' + parts.slice(0, 2).join('/') : '/admin/dashboard'
  const section = parts[1]
  const needs: Record<string, string> = { content: 'content.view', ventures: 'ventures.view', programs: 'programs.view', events: 'events.view', news: 'news.view', users: 'users.view' }
  const blocked = access && section !== 'dashboard' && !access.admin && !access.permissions.includes(needs[section])
  return (
    <div className="flex h-dvh overflow-hidden">
      <AdminSidebar className="hidden w-64 md:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <AdminSidebar onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          {path !== '/admin/dashboard' && (
            <Button variant="ghost" onClick={() => (history.current.length > 1 ? router.back() : router.push(parent))}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
          )}
        </header>
        <main className="flex-1 overflow-y-auto">{blocked ? <p className="p-6">You do not have access to this section.</p> : children}</main>
      </div>
    </div>
  )
}
