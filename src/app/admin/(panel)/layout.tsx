import { redirect } from 'next/navigation'
import { getActor } from '@/lib/rbac'
import { AdminSidebar } from '@/components/admin/sidebar'

export const dynamic = 'force-dynamic'

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  // Server-side session + active-user check for EVERY admin page. Permissions below only shape the menu;
  // each API route re-checks authorization independently.
  const actor = await getActor()
  if (!actor) redirect('/admin/login')
  return (
    <div className="flex min-h-screen">
      <AdminSidebar permissions={[...actor.permissions]} isSuperAdmin={actor.isSuperAdmin} userName={actor.name} />
      <main className="min-w-0 flex-1 pt-14 md:pt-0">{children}</main>
    </div>
  )
}
