# AFRIVIA Platform - Backend API Documentation

## Authentication
- `POST /api/auth/login` - User login with role/permission loading

## Programs
- `GET /api/programs` - List all programs with filters
- `POST /api/programs` - Create new program
- `GET /api/public/programs` - Public program listing
- `GET /api/program-categories` - Program categories
- `POST /api/program-categories` - Create category

## Forms & Applications
- `GET /api/forms` - List all forms
- `POST /api/forms` - Create new form
- `GET /api/applications` - List applications with filters
- `POST /api/applications` - Submit application
- `PATCH /api/applications/[id]/status` - Update application status

## Finance
- `GET /api/payments` - List payment submissions
- `POST /api/payments` - Create payment submission
- `PATCH /api/payments/[id]/verify` - Verify/reject payment
- `GET /api/payment-methods` - List payment methods
- `POST /api/payment-methods` - Create payment method
- `GET /api/invoices` - List invoices

## Ventures
- `GET /api/ventures` - List ventures
- `POST /api/ventures` - Create venture
- `GET /api/venture-categories` - Venture categories
- `POST /api/venture-categories` - Create category

## Users & Permissions
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `GET /api/roles` - List roles with permissions
- `POST /api/roles` - Create role
- `GET /api/permissions` - List permissions
- `POST /api/permissions` - Create permission

## Content
- `GET /api/articles` - List articles
- `POST /api/articles` - Create article
- `GET /api/events` - List events
- `POST /api/events` - Create event
- `GET /api/contact` - List contact enquiries
- `POST /api/contact` - Submit contact form

## System
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/analytics` - Analytics data
- `GET /api/audit` - Audit logs
- `POST /api/audit` - Create audit log
- `GET /api/settings` - Site settings
- `PUT /api/settings` - Update settings
- `GET /api/email-templates` - Email templates
- `POST /api/email-templates` - Create email template

## API Response Format
All endpoints return JSON:
```json
{
  "data": { ... },
  "error": "Error message (if applicable)"
}
```

## Authentication
Most admin endpoints require authentication. Include session/token in headers:
```
Authorization: Bearer <token>
```

## Pagination
List endpoints support pagination via query params:
```
?page=1&limit=20
```

## Filtering
List endpoints support filtering:
```
?status=Published&category=Education
```
