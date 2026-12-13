// Single source of truth for the permission registry and default role matrix.
// Used by the seed script and by authorization checks. Admins can add custom
// permissions/roles from the dashboard; the entries below are the protected
// "system" set that the application code itself relies on.

export type PermissionDef = { identifier: string; name: string; category: string }

const p = (category: string, actions: string[]): PermissionDef[] =>
  actions.map((a) => ({
    identifier: `${category.toLowerCase().replace(/ & /g, '_').replace(/\s+/g, '_')}.${a}`,
    name: `${a.replace(/\./g, ' ')} ${category}`.replace(/\b\w/g, (c) => c.toUpperCase()),
    category,
  }))

export const SYSTEM_PERMISSIONS: PermissionDef[] = [
  ...p('Programs', ['view', 'create', 'edit', 'delete', 'publish', 'archive']),
  ...p('Forms', ['view', 'create', 'edit', 'delete', 'publish', 'submissions.view']),
  ...p('Applications', ['view', 'review', 'assign', 'approve', 'reject', 'export']),
  ...p('Finance', [
    'view', 'dashboard.view', 'payments.view', 'payments.verify', 'payments.reject',
    'payments.export', 'invoices.create', 'invoices.view', 'invoices.download',
    'invoices.send', 'reports.view', 'methods.manage',
  ]),
  ...p('Scheduling', ['view', 'configure', 'assign', 'edit']),
  ...p('Users', ['view', 'create', 'edit', 'delete']),
  ...p('Roles', ['view', 'create', 'edit', 'delete']),
  ...p('Permissions', ['view', 'create', 'edit', 'delete', 'assign']),
  ...p('Ventures', ['view', 'create', 'edit', 'delete', 'publish']),
  ...p('News', ['view', 'create', 'edit', 'delete', 'publish']),
  ...p('Events', ['view', 'create', 'edit', 'delete', 'publish']),
  ...p('Content', ['view', 'edit']),
  ...p('Media', ['view', 'upload', 'delete']),
  ...p('Enquiries', ['view', 'manage']),
  ...p('Notifications', ['view', 'manage']),
  ...p('Audit', ['view']),
  ...p('Analytics', ['view']),
  ...p('Settings', ['view', 'edit']),
  // Scope permission: without it a user only sees programs they are assigned to.
  { identifier: 'scope.all_programs', name: 'Access All Programs', category: 'Scope' },
  // Without this, a user only sees applications assigned to them (e.g. Application Reviewer).
  { identifier: 'scope.all_applications', name: 'See All Applications In Scope', category: 'Scope' },
]

export const ALL_IDS = SYSTEM_PERMISSIONS.map((x) => x.identifier)
const viewOnly = ALL_IDS.filter((i) => i.endsWith('.view') || i.endsWith('.dashboard.view') || i.endsWith('.submissions.view'))

export const SUPER_ADMIN_ROLE = 'Super Administrator'

// Default roles. These are *starting points*; they can be edited from the UI
// (except Super Administrator, which is protected).
export const DEFAULT_ROLES: { name: string; description: string; isSystem?: boolean; permissions: string[] }[] = [
  { name: SUPER_ADMIN_ROLE, description: 'Full system access. Protected role.', isSystem: true, permissions: ALL_IDS },
  {
    name: 'Administrator',
    description: 'Manage content, programs, forms and applications. No user/role administration.',
    permissions: ALL_IDS.filter((i) => !/^(users|roles|permissions)\./.test(i) && !i.startsWith('finance.payments.verify') && !i.startsWith('finance.payments.reject')),
  },
  {
    name: 'Finance Officer',
    description: 'Verify payments, issue and send invoices.',
    permissions: ['finance.view', 'finance.dashboard.view', 'finance.payments.view', 'finance.payments.verify', 'finance.payments.reject', 'finance.invoices.create', 'finance.invoices.view', 'finance.invoices.download', 'finance.invoices.send', 'programs.view', 'scope.all_programs'],
  },
  {
    name: 'Finance Manager',
    description: 'Finance officer rights plus reports, exports and payment-method management.',
    permissions: ALL_IDS.filter((i) => i.startsWith('finance.') || ['programs.view', 'scope.all_programs'].includes(i)),
  },
  {
    name: 'Program Manager',
    description: 'Manage assigned programs, applications and scheduling.',
    permissions: ['programs.view', 'programs.edit', 'forms.view', 'forms.submissions.view', 'applications.view', 'applications.review', 'applications.assign', 'applications.approve', 'applications.reject', 'applications.export', 'scope.all_applications', 'scheduling.view', 'scheduling.configure', 'scheduling.assign', 'scheduling.edit'],
  },
  {
    name: 'Application Reviewer',
    description: 'Review assigned applications and add notes.',
    permissions: ['applications.view', 'applications.review', 'forms.submissions.view'],
  },
  {
    name: 'Content Editor',
    description: 'Edit website content, news and events. No financial access.',
    permissions: ['content.view', 'content.edit', 'news.view', 'news.create', 'news.edit', 'events.view', 'events.create', 'events.edit', 'media.view', 'media.upload', 'ventures.view', 'programs.view', 'scope.all_programs'],
  },
  { name: 'Auditor', description: 'Read-only access to records and audit logs.', permissions: [...viewOnly, 'audit.view', 'scope.all_programs', 'scope.all_applications'] },
]
