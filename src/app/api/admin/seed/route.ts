import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// WARNING: This endpoint should only be used in development or once to seed the database
// Remove or secure this endpoint after use
export async function POST(request: NextRequest) {
  try {
    // Verify the request has a secret key to prevent unauthorized seeding
    const body = await request.json()
    if (body.secret !== (process.env.SEED_SECRET || 'seed-afrivia-2024')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('Starting seed...')

    // Create roles
    const superAdminRole = await prisma.role.upsert({
      where: { name: 'Super Administrator' },
      update: {},
      create: {
        name: 'Super Administrator',
        description: 'Complete system administration with all permissions',
        isActive: true,
      },
    })

    const adminRole = await prisma.role.upsert({
      where: { name: 'Administrator' },
      update: {},
      create: {
        name: 'Administrator',
        description: 'Administrative access to manage content and programs',
        isActive: true,
      },
    })

    // Create permissions
    const permissions = [
      { identifier: 'programs.view', name: 'View Programs', category: 'Programs' },
      { identifier: 'programs.create', name: 'Create Programs', category: 'Programs' },
      { identifier: 'programs.edit', name: 'Edit Programs', category: 'Programs' },
      { identifier: 'programs.delete', name: 'Delete Programs', category: 'Programs' },
      { identifier: 'ventures.view', name: 'View Ventures', category: 'Ventures' },
      { identifier: 'ventures.create', name: 'Create Ventures', category: 'Ventures' },
      { identifier: 'ventures.edit', name: 'Edit Ventures', category: 'Ventures' },
      { identifier: 'ventures.delete', name: 'Delete Ventures', category: 'Ventures' },
      { identifier: 'news.view', name: 'View News', category: 'News' },
      { identifier: 'news.create', name: 'Create News', category: 'News' },
      { identifier: 'news.edit', name: 'Edit News', category: 'News' },
      { identifier: 'news.delete', name: 'Delete News', category: 'News' },
      { identifier: 'events.view', name: 'View Events', category: 'Events' },
      { identifier: 'events.create', name: 'Create Events', category: 'Events' },
      { identifier: 'events.edit', name: 'Edit Events', category: 'Events' },
      { identifier: 'events.delete', name: 'Delete Events', category: 'Events' },
      { identifier: 'content.view', name: 'View Content', category: 'Content' },
      { identifier: 'content.edit', name: 'Edit Content', category: 'Content' },
      { identifier: 'users.view', name: 'View Users', category: 'Users' },
      { identifier: 'users.create', name: 'Create Users', category: 'Users' },
      { identifier: 'users.edit', name: 'Edit Users', category: 'Users' },
      { identifier: 'users.delete', name: 'Delete Users', category: 'Users' },
    ]

    for (const perm of permissions) {
      await prisma.permission.upsert({
        where: { identifier: perm.identifier },
        update: {},
        create: perm,
      })
    }

    // Assign all permissions to Super Administrator
    const allPermissions = await prisma.permission.findMany()
    for (const permission of allPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: superAdminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      })
    }

    // Create admin user
    const passwordHash = await bcrypt.hash('admin123', 10)
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@afrivia.com' },
      update: {},
      create: {
        email: 'admin@afrivia.com',
        passwordHash,
        firstName: 'Admin',
        lastName: 'User',
        isActive: true,
      },
    })

    // Assign Super Administrator role to admin user
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUser.id,
          roleId: superAdminRole.id,
        },
      },
      update: {},
      create: {
        userId: adminUser.id,
        roleId: superAdminRole.id,
      },
    })

    console.log('Seed completed successfully!')

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      admin: {
        email: 'admin@afrivia.com',
        password: 'admin123'
      }
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: 'Seed failed', details: String(error) }, { status: 500 })
  }
}
