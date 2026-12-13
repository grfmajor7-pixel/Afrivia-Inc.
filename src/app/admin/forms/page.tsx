import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'

export default async function FormsPage() {
  if (await deny()) return <p className="p-6">You do not have permission to view forms.</p>
  const forms = await prisma.form.findMany({ include: { program: true, _count: { select: { submissions: true } } } })
  return (
    <div className="space-y-2 p-6">
      <h1 className="text-3xl font-bold">Application forms</h1>
      <p>Each program gets its form when you save it.</p>
      {forms.length === 0 && <p>No forms yet.</p>}
      {forms.map(f => (
        <p key={f.id} className="flex flex-wrap justify-between gap-2 border-b py-2">
          <span>{f.name} · {f._count.submissions} applications</span>
          <span className="flex gap-4"><Link className="underline" href={`/admin/forms/${f.id}`}>Edit questions</Link>{f.program && <a className="underline" href={`/apply/${f.program.slug}`} target="_blank">View</a>}</span>
        </p>
      ))}
    </div>
  )
}
