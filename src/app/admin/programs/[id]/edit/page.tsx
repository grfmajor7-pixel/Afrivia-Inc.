import { ProgramForm } from '@/components/admin/program-form'
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <ProgramForm id={(await params).id} /> }
