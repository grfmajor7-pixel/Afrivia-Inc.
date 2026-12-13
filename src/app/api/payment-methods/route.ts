import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export const methodSchema = z.object({
  name: z.string().min(1).max(200),
  provider: z.string().min(1).max(200).optional(),
  accountNumber: z.string().min(1).max(200).optional(),
  accountHolder: z.string().min(1).max(200).optional(),
  bankName: z.string().min(1).max(200).optional(),
  currency: z.string().min(3).max(3).optional(),
  instructions: z.string().optional(),
  paymentInstructions: z.string().optional(),
  requiresTransactionRef: z.boolean().optional(),
  requiresReference: z.boolean().optional(),
  requiresProof: z.boolean().optional(),
  isActive: z.boolean().optional()
})

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const paymentMethods = await prisma.paymentMethod.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ paymentMethods })
  } catch (error) {
    console.error('Payment methods fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('superadmin-only')
  if (denied) return denied
  try {
    const body = await request.json()
    const {
      name,
      provider,
      accountNumber,
      accountHolder,
      bankName,
      currency,
      instructions,
      paymentInstructions,
      requiresTransactionRef,
      requiresReference,
      requiresProof,
      isActive
    } = body

    const paymentMethod = await prisma.paymentMethod.create({
      data: {
        name,
        provider,
        accountNumber,
        accountHolder,
        bankName,
        currency,
        paymentInstructions: paymentInstructions ?? instructions ?? '',
        requiresReference: requiresReference ?? requiresTransactionRef,
        requiresProof,
        isActive: isActive ?? true
      }
    })

    return NextResponse.json({ paymentMethod }, { status: 201 })
  } catch (error) {
    console.error('Payment method creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
