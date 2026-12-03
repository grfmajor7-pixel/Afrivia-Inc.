# Deployment Guide

## Environment Setup

### Required Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# Authentication
NEXTAUTH_SECRET="your-secure-random-secret-key-min-32-characters"
NEXTAUTH_URL="https://yourdomain.com"

# AWS S3 (File Storage)
AWS_ACCESS_KEY_ID="your-aws-access-key-id"
AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-s3-bucket-name"

# Email Service
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="noreply@afrivia.com"

# Application
NODE_ENV="production"
```

## Deployment Platforms

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

```bash
npm install -g vercel
vercel
```

### Railway

1. Connect GitHub repository
2. Configure environment variables
3. Deploy

### AWS/Other

1. Build the application:
```bash
npm run build
```

2. Start the server:
```bash
npm start
```

## Post-Deployment Steps

1. **Change default admin password**
   - Login at /admin/login
   - Go to Users page
   - Update admin password

2. **Configure AWS S3**
   - Create S3 bucket
   - Set up CORS policy
   - Add credentials to environment variables

3. **Configure Email Service**
   - Set up SMTP service (Gmail, SendGrid, etc.)
   - Add credentials to environment variables
   - Test email sending

4. **Verify Database Connection**
   - Check that all tables are created
   - Run seed script if needed

5. **Test Critical Flows**
   - Program creation
   - Form building
   - Application submission
   - Payment verification
   - Invoice generation

## Security Checklist

- [ ] Change default admin password
- [ ] Use strong NEXTAUTH_SECRET
- [ ] Enable HTTPS
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Enable audit logging
- [ ] Review permissions
- [ ] Test authentication

## Monitoring

Set up monitoring for:
- Application performance
- Database health
- API error rates
- Storage usage
- Email delivery

## Backups

- Database: Configure automated backups
- S3: Enable versioning
- Code: Git repository
