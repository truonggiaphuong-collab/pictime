# PicTime - Professional Photo Gallery Platform

A production-ready SaaS platform for photographers to deliver beautiful photo galleries to clients. Built with Next.js 14, TypeScript, Prisma, and AWS S3.

## 🚀 Quick Start Options

### Option 1: Local Setup (Requires Node.js)
```bash
npm run setup
```

### Option 2: Test Without Node.js Installation
**No local installation needed!** See [TEST_WITHOUT_NODE.md](./TEST_WITHOUT_NODE.md) for options:
- 🌐 **StackBlitz** - Instant online IDE (recommended)
- 🌐 **CodeSandbox** - Full-featured online development
- 🚀 **Vercel Deployment** - Free hosting (see [DEPLOY_VERCEL.md](./DEPLOY_VERCEL.md))
- 👀 **Static Preview** - Open `TEST_STATIC_PREVIEW.html` in browser

**See [TEST_WITHOUT_NODE.md](./TEST_WITHOUT_NODE.md) for detailed instructions.**

## Features

### For Photographers
- **Dashboard**: Create and manage multiple galleries
- **Photo Upload**: Drag & drop upload with automatic image processing
- **Gallery Management**: Set passwords, expiration dates, and descriptions
- **Analytics**: View favorites, selections, and download statistics
- **Share Links**: Generate shareable links for clients

### For Clients
- **Beautiful Gallery View**: Responsive masonry grid layout
- **Fullscreen Lightbox**: View photos in fullscreen with navigation
- **Favorites**: Mark favorite photos with heart icon
- **Selection**: Select photos for download
- **Download**: Download individual photos or selected photos as ZIP
- **Password Protection**: Secure gallery access

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Backend**: Next.js API routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with HTTP-only cookies
- **Storage**: AWS S3 compatible storage
- **Image Processing**: Sharp for thumbnails and previews

## Getting Started

### Quick Start (Local Development)

For detailed setup instructions, see [LOCAL_SETUP.md](./LOCAL_SETUP.md)

**Quick setup commands:**
```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env
# Edit .env with your database URL

# 3. Set up database
npm run db:generate
npm run db:migrate
npm run db:seed

# 4. Start development server
npm run dev
```

**Access the application:**
- Dashboard: http://localhost:3000/login
- Demo Gallery: http://localhost:3000/gallery/wedding-sarah-john-2024
- Login: `photographer@example.com` / `password123`

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **AWS S3** (optional for local development)

### Installation Steps

1. **Clone the repository:**
```bash
git clone <your-repo-url>
cd pictime
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/pictime"
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
AWS_ACCESS_KEY_ID="your-access-key"  # Optional for local dev
AWS_SECRET_ACCESS_KEY="your-secret-key"  # Optional for local dev
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-bucket-name"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. **Set up the database:**
```bash
# Generate Prisma Client
npm run db:generate

# Create database tables
npm run db:migrate

# Seed with sample data
npm run db:seed
```

5. **Run the development server:**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Documentation

- **[LOCAL_SETUP.md](./LOCAL_SETUP.md)** - Detailed local development setup guide
- **[QUICKSTART.md](./QUICKSTART.md)** - Quick start guide
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment guide
- **[CLIENT_SELECTION_WORKFLOW.md](./CLIENT_SELECTION_WORKFLOW.md)** - Client selection workflow
- **[SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)** - Setup checklist

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── galleries/    # Gallery management
│   │   ├── photos/       # Photo management
│   │   ├── upload/       # Photo upload
│   │   └── public/       # Public client endpoints
│   ├── dashboard/        # Photographer dashboard
│   ├── gallery/          # Client gallery viewer
│   └── login/            # Authentication pages
├── components/
│   ├── dashboard/       # Dashboard components
│   ├── gallery/         # Gallery viewer components
│   └── ui/              # shadcn/ui components
├── lib/
│   ├── auth.ts          # Authentication utilities
│   ├── db.ts            # Prisma client
│   ├── storage.ts       # S3 storage utilities
│   └── utils.ts         # Utility functions
└── prisma/
    └── schema.prisma    # Database schema
```

## API Routes

### Authentication
- `POST /api/auth/signup` - Create photographer account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Galleries
- `GET /api/galleries` - List galleries
- `POST /api/galleries` - Create gallery
- `GET /api/galleries/[id]` - Get gallery details
- `PATCH /api/galleries/[id]` - Update gallery
- `DELETE /api/galleries/[id]` - Delete gallery

### Photos
- `POST /api/upload` - Upload photo
- `DELETE /api/photos/[id]` - Delete photo
- `POST /api/photos/reorder` - Reorder photos

### Public (Client)
- `GET /api/public/gallery/[slug]` - Get public gallery
- `POST /api/public/favorites` - Add favorite
- `DELETE /api/public/favorites` - Remove favorite
- `GET /api/public/favorites` - List favorites
- `POST /api/public/selections` - Select photo
- `DELETE /api/public/selections` - Deselect photo
- `GET /api/public/selections` - List selections
- `POST /api/public/download` - Download photos as ZIP

## Deployment

### Vercel + Supabase

1. Push your code to GitHub
2. Connect to Vercel
3. Set up Supabase PostgreSQL database
4. Configure environment variables in Vercel
5. Deploy!

### Environment Variables for Production

Make sure to set all required environment variables in your hosting platform:
- `DATABASE_URL`
- `JWT_SECRET`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `AWS_S3_BUCKET`
- `NEXT_PUBLIC_APP_URL`

## Security Features

- JWT authentication with HTTP-only cookies
- Password-protected galleries
- Signed S3 URLs for secure file access
- Private S3 buckets
- Rate limiting ready (can be added with middleware)

## Image Processing

When a photo is uploaded:
1. Original image is stored in S3
2. Thumbnail (300px) is generated
3. Preview (1200px) is generated
4. Metadata is stored in database

All images are optimized for web delivery.

## License

MIT
