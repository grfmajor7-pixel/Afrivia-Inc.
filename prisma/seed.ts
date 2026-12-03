import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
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

  // Create program categories
  const educationCategory = await prisma.programCategory.upsert({
    where: { slug: 'education-training' },
    update: {},
    create: {
      name: 'Education & Training',
      slug: 'education-training',
      description: 'Educational programs and training initiatives',
      displayOrder: 1,
    },
  })

  const researchCategory = await prisma.programCategory.upsert({
    where: { slug: 'research-academic-support' },
    update: {},
    create: {
      name: 'Research & Academic Support',
      slug: 'research-academic-support',
      description: 'Research support and academic assistance programs',
      displayOrder: 2,
    },
  })

  // Create venture category
  const healthcareCategory = await prisma.ventureCategory.upsert({
    where: { slug: 'healthcare-technology' },
    update: {},
    create: {
      name: 'Healthcare Technology',
      slug: 'healthcare-technology',
      description: 'Healthcare and medical technology ventures',
      displayOrder: 1,
    },
  })

  // Create Afrivia Healthcare venture
  const afriviaHealthcare = await prisma.venture.upsert({
    where: { slug: 'afrivia-healthcare' },
    update: {},
    create: {
      name: 'Afrivia Healthcare',
      slug: 'afrivia-healthcare',
      industry: 'Healthcare Technology',
      shortDescription: 'A digital healthcare platform for integrated health information management',
      fullDescription: 'A digital healthcare platform designed to support healthcare facilities, healthcare professionals and patients through integrated health information management and healthcare service access.',
      status: 'Published',
      isFeatured: true,
      displayOrder: 1,
      createdBy: adminUser.id,
      categoryId: healthcareCategory.id,
    },
  })

  // Create Digital Pathway program
  const digitalPathway = await prisma.program.upsert({
    where: { slug: 'afrivia-digital-pathway' },
    update: {},
    create: {
      title: 'Afrivia Digital Pathway',
      slug: 'afrivia-digital-pathway',
      headline: 'Learn. Practice. Build Your Future.',
      programType: 'Computer Literacy Training',
      categoryId: educationCategory.id,
      shortDescription: 'A three-month tuition-free computer literacy initiative',
      fullDescription: 'Afrivia Digital Pathway is a three-month tuition-free computer literacy initiative designed to equip participants with essential computer skills and practical digital competencies.',
      objectives: JSON.stringify([
        'Learn basic computer operations',
        'Master Microsoft Office applications',
        'Develop graphic design skills',
        'Navigate the internet effectively',
      ]),
      targetAudience: 'Anyone interested in developing computer literacy skills',
      eligibilityRequirements: 'No prior computer experience required',
      benefits: JSON.stringify([
        'Tuition-free training',
        'Hands-on practical experience',
        'Certificate of completion',
        'Career development support',
      ]),
      duration: '3 months',
      location: 'Monrovia, Liberia',
      deliveryMethod: 'In-person',
      tuitionFee: 0,
      registrationFee: 20,
      currency: 'USD',
      registrationOpenDate: new Date('2026-12-10'),
      registrationCloseDate: new Date('2027-01-05'),
      programCommencementDate: new Date('2027-01-08'),
      applicationEnabled: true,
      requiredDocuments: JSON.stringify([]),
      confirmationMessage: 'Thank you for your application. We will review it and get back to you soon.',
      autoEmailNotifications: false,
      maxDaysPerWeek: 2,
      weeklyTrainingHours: 4,
      availableWeekdays: JSON.stringify([]),
      availableTimeRanges: JSON.stringify([]),
      status: 'Published',
      isFeatured: true,
      createdBy: adminUser.id,
    },
  })

  // Create Research Support program
  const researchSupport = await prisma.program.upsert({
    where: { slug: 'research-support' },
    update: {},
    create: {
      title: 'Research/Thesis Writing Initiative',
      slug: 'research-support',
      headline: 'STUCK ON YOUR THESIS OR DISSERTATION?',
      programType: 'Academic Research Support',
      categoryId: researchCategory.id,
      shortDescription: 'Academic research support for undergraduate and graduate students',
      fullDescription: 'A structured academic research support initiative designed to assist undergraduate and graduate students as they navigate research development, thesis preparation, data analysis, academic presentation and defense preparation.',
      objectives: JSON.stringify([
        'Develop strong research proposals',
        'Conduct effective literature reviews',
        'Perform statistical analysis',
        'Prepare for thesis defense',
      ]),
      targetAudience: 'Undergraduate and graduate students',
      eligibilityRequirements: 'Currently enrolled in an academic program',
      benefits: JSON.stringify([
        'Expert guidance and support',
        'Professional editing services',
        'Defense preparation coaching',
        'Data analysis assistance',
      ]),
      duration: 'Flexible',
      location: 'Remote/In-person',
      deliveryMethod: 'Hybrid',
      tuitionFee: null,
      registrationFee: null,
      currency: 'USD',
      applicationEnabled: false,
      requiredDocuments: JSON.stringify([]),
      confirmationMessage: 'Thank you for your enquiry. We will get back to you soon.',
      autoEmailNotifications: false,
      maxDaysPerWeek: 0,
      weeklyTrainingHours: 0,
      availableWeekdays: JSON.stringify([]),
      availableTimeRanges: JSON.stringify([]),
      status: 'Published',
      isFeatured: true,
      createdBy: adminUser.id,
    },
  })

  console.log('Seed completed successfully!')
  console.log('Admin login: admin@afrivia.com / admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
