'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Stats = {
  publishedPrograms: number; activePrograms: number; openApplications: number; totalApplications: number; newApplications: number
  publishedVentures: number; upcomingEvents: number; recentEnquiries: number; totalRevenue: number | null
  recentActivity: { id: string; action: string; entityType: string; createdAt: string; user: { email: string } | null }[]
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { fetch('/api/dashboard/stats').then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); setStats(d.stats) }).catch((e) => setError(e.message)) }, [])

  if (error) return <p role="alert" className="p-6 text-red-700">{error}</p>
  if (!stats) return <p role="status" className="p-6">Loading…</p>
  const tiles: [string, number, string][] = [
    ['Published programs', stats.publishedPrograms, '/admin/programs'], ['Active programs', stats.activePrograms, '/admin/programs'],
    ['Programs open for applications', stats.openApplications, '/admin/programs'], ['Total applications', stats.totalApplications, '/admin/applications'],
    ['New applications', stats.newApplications, '/admin/applications'], ['Published ventures', stats.publishedVentures, '/admin/ventures'],
    ['Upcoming events', stats.upcomingEvents, '/admin/events'], ['New enquiries', stats.recentEnquiries, '/admin/notifications'],
  ]
  return (
    <div className="space-y-8 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {tiles.map(([label, n, href]) => <Link key={label} href={href} className="border-l-2 border-emerald-700 pl-3"><div className="text-3xl font-semibold">{n}</div><div className="text-sm text-muted-foreground">{label}</div></Link>)}
        {stats.totalRevenue !== null && <Link href="/admin/finance" className="border-l-2 border-amber-500 pl-3"><div className="text-3xl font-semibold">{stats.totalRevenue.toFixed(2)}</div><div className="text-sm text-muted-foreground">Verified revenue (all programs, as recorded)</div></Link>}
      </div>
      {stats.recentActivity.length > 0 && (
        <section><h2 className="mb-2 font-medium">Recent administrative activity</h2>
          <ul className="divide-y text-sm">{stats.recentActivity.map((a) => <li key={a.id} className="flex justify-between py-2"><span><span className="font-mono text-xs">{a.action}</span> · {a.entityType}</span><span className="text-muted-foreground">{a.user?.email ?? 'system'} · {new Date(a.createdAt).toLocaleString()}</span></li>)}</ul></section>)}
    </div>
  )
}
