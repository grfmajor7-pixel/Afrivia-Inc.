import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { AdminSidebar } from '@/components/admin/sidebar'

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/admin/login')
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar className="w-64 hidden md:block" />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
