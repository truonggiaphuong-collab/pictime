# Deployment Guide

This guide covers deploying PicTime to production environments.

## Prerequisites

- PostgreSQL database (Supabase, AWS RDS, or self-hosted)
- AWS S3 bucket (or compatible storage like DigitalOcean Spaces, Cloudflare R2)
- Node.js 18+ runtime environment

## Deployment Options

### Option 1: Vercel + Supabase (Recommended)

#### 1. Set up Supabase Database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > Database
3. Copy the connection string
4. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```

#### 2. Set up AWS S3

1. Create an S3 bucket
2. Create an IAM user with S3 access
3. Generate access keys
4. Configure bucket CORS:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": []
     }
   ]
   ```

#### 3. Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables:
   ```
   DATABASE_URL=postgresql://...
   JWT_SECRET=your-random-secret-key
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=your-bucket-name
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   ```
4. Deploy!

### Option 2: AWS (EC2/ECS/Lambda)

#### Using AWS Amplify

1. Connect GitHub repository
2. Configure build settings:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci
           - npx prisma generate
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
   ```
3. Set environment variables
4. Deploy

#### Using Docker

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### Option 3: Railway

1. Connect GitHub repository
2. Add PostgreSQL service
3. Add environment variables
4. Deploy automatically

## Environment Variables

Required for production:

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Authentication
JWT_SECRET=generate-a-random-secret-key-min-32-chars

# AWS S3
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
AWS_S3_ENDPOINT=  # Optional, for S3-compatible services

# Application
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Client Session (optional)
CLIENT_SESSION_SECRET=another-random-secret
```

## Database Migrations

Before first deployment:

```bash
npx prisma migrate deploy
```

For development:

```bash
npx prisma migrate dev
```

## Post-Deployment Checklist

- [ ] Database migrations applied
- [ ] Environment variables configured
- [ ] S3 bucket accessible
- [ ] CORS configured correctly
- [ ] Domain configured (if using custom domain)
- [ ] SSL certificate active
- [ ] Test authentication flow
- [ ] Test photo upload
- [ ] Test gallery sharing
- [ ] Test client gallery view

## Performance Optimization

1. **Image CDN**: Consider using CloudFront or Cloudflare in front of S3
2. **Database**: Use connection pooling (PgBouncer)
3. **Caching**: Add Redis for session caching (optional)
4. **Rate Limiting**: Add middleware for API rate limiting

## Monitoring

Consider adding:
- Error tracking (Sentry)
- Analytics (Plausible, Google Analytics)
- Uptime monitoring (UptimeRobot, Pingdom)

## Security Checklist

- [ ] Strong JWT_SECRET (32+ random characters)
- [ ] HTTPS enabled
- [ ] S3 bucket is private
- [ ] Database credentials secured
- [ ] Environment variables not exposed
- [ ] Rate limiting enabled (recommended)
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (Prisma handles this)
