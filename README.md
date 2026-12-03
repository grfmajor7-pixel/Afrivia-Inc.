# AFRIVIA Platform

A comprehensive corporate website and integrated digital program-management platform for AFRIVIA INC.

## Overview

AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society. This platform combines a public corporate website with a full-featured administration system for managing programs, applications, payments, and more.

## Technology Stack

- **Framework**: Next.js 16.4.6 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with Turbopack
- **UI Components**: shadcn/ui
- **Database**: Prisma ORM with SQLite (development) / PostgreSQL (production)
- **Authentication**: NextAuth.js
- **Icons**: lucide-react
- **Validation**: zod

## Project Structure

```
afrivia-platform/
├── prisma/
│   ├── schema.prisma          # Database schema (40+ models)
│   └── seed.ts                # Database seeding script
├── src/
│   ├── app/
│   │   ├── admin/             # Admin dashboard pages
│   │   │   ├── applications/  # Application management
│   │   │   ├── audit/         # Audit logs
│   │   │   ├── dashboard/     # Admin overview
│   │   │   ├── events/        # Events management
│   │   │   ├── finance/       # Finance & payments
│   │   │   ├── forms/         # Form builder
│   │   │   ├── login/         # Admin login
│   │   │   ├── media/         # Media library
│   │   │   ├── news/          # News management
│   │   │   ├── notifications/ # Email templates
│   │   │   ├── programs/      # Program management
│   │   │   ├── scheduling/    # Scheduling configuration
│   │   │   ├── users/         # User & role management
│   │   │   ├── ventures/      # Venture management
│   │   │   └── content/       # Website content management
│   │   ├── apply/             # Public application forms
│   │   ├── about/             # About page
│   │   ├── contact/           # Contact page
│   │   ├── news/              # Public news page
│   │   ├── programs/          # Public programs pages
│   │   ├── ventures/          # Public ventures pages
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage
│   │   ├── sitemap.ts         # SEO sitemap
│   │   └── robots.ts          # SEO robots.txt
│   ├── components/
│   │   ├── admin/             # Admin-specific components
│   │   │   └── sidebar.tsx    # Admin navigation
│   │   ├── layout/            # Layout components
│   │   │   ├── header.tsx     # Site header
│   │   │   └── footer.tsx     # Site footer
│   │   └── ui/                # shadcn/ui components
│   ├── lib/
│   │   ├── auth.ts            # Authentication helpers
│   │   ├── constants.ts       # Application constants
│   │   └── prisma.ts          # Prisma client
│   └── app/
│       └── globals.css        # Global styles
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database (Supabase recommended)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd afrivia-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@host:port/database"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
```

4. Initialize the database:
```bash
npx prisma generate
npx prisma db push
```

5. Seed the database:
```bash
npx tsx prisma/seed.ts
```

6. Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Admin Access

Default admin credentials:
- Email: `admin@afrivia.com`
- Password: `admin123`

**Important**: Change the default password in production.

## Features

### Public Website
- **Homepage**: Hero section, ventures preview, programs showcase, news section
- **About**: Company story, vision, mission, values, leadership
- **Ventures**: Directory and individual venture pages
- **Programs**: Program directory with detailed program pages
- **Contact**: Contact form with enquiry submission
- **News**: News and insights listing

### Admin Dashboard
- **CMS**: Manage ventures, programs, news, events, and website content
- **Form Builder**: Drag-and-drop form builder with 17 field types
- **Applications**: Application management with review workflow
- **Finance**: Payment verification and invoice generation
- **Scheduling**: Configure program schedules and availability
- **Users & Roles**: User management with granular permissions
- **Media Library**: Image and document management
- **Analytics**: Performance metrics and reporting
- **Notifications**: Email templates and notification history
- **Audit Logs**: Track all sensitive operations

### Database Schema

The platform includes 40+ database models covering:
- Users, roles, and permissions
- Programs and program categories
- Forms and form submissions
- Payment methods and submissions
- Financial transactions and invoices
- Scheduling and availability
- Audit logging
- Media management
- Notifications

## Development

### Database Management

```bash
# Generate Prisma client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio
npx prisma studio

# Seed database
npx tsx prisma/seed.ts
```

### Building for Production

```bash
npm run build
npm start
```

## Deployment

### Environment Variables for Production

```env
DATABASE_URL="postgresql://user:password@host:port/database"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-production-secret"
```

**Note**: For production with PostgreSQL:
1. Change the Prisma schema provider from `sqlite` to `postgresql`
2. Update the `DATABASE_URL` to your PostgreSQL connection string
3. Run `npx prisma migrate dev --name init` to create the migration
4. Run `npx prisma migrate deploy` on production to apply migrations

**Supabase Configuration**:
- URL encode special characters in password (e.g., `#` → `%23`, `$` → `%24`)
- Use port 6543 for pooler connection or 5432 for direct connection
- Ensure your IP is whitelisted in Supabase dashboard

### Recommended Deployment Platforms

- Vercel (recommended for Next.js)
- Railway
- Render
- AWS (with configuration)

## SEO

The platform includes:
- Dynamic sitemap generation
- robots.txt configuration
- Open Graph meta tags
- Twitter Card support
- Structured data ready for extension

## Security Considerations

- Change default admin password before production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Implement rate limiting for API routes
- Validate all file uploads
- Keep dependencies updated

## Brand Guidelines

### Colors
- **Primary (Navy)**: `#0f172a`
- **Secondary (Green)**: `#166534`
- **Accent (Gold)**: `#ca8a04`
- **Background**: White and subtle neutrals

### Typography
- Font: Inter (via Google Fonts)
- Modern, clean, and professional

## Support

For support, please contact:
- Email: info@afrivia.com
- WhatsApp: +231775965219

## License

Copyright © 2024 AFRIVIA INC. All rights reserved.
