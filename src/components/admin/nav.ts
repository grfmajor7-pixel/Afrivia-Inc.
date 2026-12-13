// Navigation as specified in the brief. `needs` = any-of permissions; no `needs` = any signed-in staff.
export type NavItem = { title: string; href: string; needs?: string[] }
export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: 'Overview', items: [
    { title: 'Dashboard', href: '/admin/dashboard' },
    { title: 'Analytics', href: '/admin/analytics', needs: ['analytics.view'] },
  ] },
  { title: 'Corporate content', items: [
    { title: 'Website content', href: '/admin/content', needs: ['content.view', 'content.edit'] },
    { title: 'Team & leadership', href: '/admin/team', needs: ['content.view', 'content.edit'] },
    { title: 'Ventures', href: '/admin/ventures', needs: ['ventures.view'] },
    { title: 'Programs', href: '/admin/programs', needs: ['programs.view'] },
    { title: 'Categories', href: '/admin/categories', needs: ['programs.view'] },
    { title: 'News & articles', href: '/admin/news', needs: ['news.view'] },
    { title: 'Events', href: '/admin/events', needs: ['events.view'] },
    { title: 'Media library', href: '/admin/media', needs: ['media.view'] },
  ] },
  { title: 'Program operations', items: [
    { title: 'Form builder', href: '/admin/forms', needs: ['forms.view'] },
    { title: 'Applications', href: '/admin/applications', needs: ['applications.view'] },
    { title: 'Applicants', href: '/admin/applicants', needs: ['applications.view'] },
    { title: 'Scheduling', href: '/admin/scheduling', needs: ['scheduling.view'] },
    { title: 'Program reports', href: '/admin/reports', needs: ['applications.export', 'applications.view'] },
  ] },
  { title: 'Financial management', items: [
    { title: 'Finance dashboard', href: '/admin/finance', needs: ['finance.dashboard.view', 'finance.payments.view'] },
    { title: 'Payment methods', href: '/admin/finance/methods', needs: ['finance.methods.manage'] },
    { title: 'Invoices', href: '/admin/finance/invoices', needs: ['finance.invoices.view'] },
    { title: 'Financial reports', href: '/admin/finance/reports', needs: ['finance.reports.view'] },
  ] },
  { title: 'System administration', items: [
    { title: 'Users, roles & permissions', href: '/admin/users', needs: ['users.view', 'roles.view', 'permissions.view'] },
    { title: 'Enquiries', href: '/admin/enquiries', needs: ['enquiries.view'] },
    { title: 'Notifications', href: '/admin/notifications', needs: ['notifications.view'] },
    { title: 'Audit logs', href: '/admin/audit', needs: ['audit.view'] },
    { title: 'Website settings', href: '/admin/settings', needs: ['settings.view', 'settings.edit'] },
  ] },
]
