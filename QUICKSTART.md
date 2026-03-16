# Quick Start Guide

Get PicTime running locally in 5 minutes.

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Database

1. Create a PostgreSQL database (local or cloud)
2. Copy `.env.example` to `.env`
3. Add your database URL:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/pictime"
   ```

## Step 3: Initialize Database

```bash
npx prisma generate
npx prisma db push
```

## Step 4: Configure AWS S3

Add to `.env`:
```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
```

**Note**: For local development, you can use:
- [LocalStack](https://localstack.cloud/) for local S3
- [MinIO](https://min.io/) for S3-compatible storage
- Or set up a test S3 bucket

## Step 5: Add Other Environment Variables

```env
JWT_SECRET=your-random-secret-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 6: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 7: Create Your First Account

1. Go to `/signup`
2. Create a photographer account
3. You'll be redirected to the dashboard

## Step 8: Create a Gallery

1. Click "New Gallery" in the dashboard
2. Fill in the gallery details
3. Click "Create Gallery"

## Step 9: Upload Photos

1. Open your gallery
2. Drag and drop photos or click to select
3. Photos will be processed automatically

## Step 10: Share with Clients

1. Copy the share link from your gallery card
2. Send it to your clients
3. Clients can view, favorite, select, and download photos

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists

### S3 Upload Errors
- Verify AWS credentials
- Check bucket name and region
- Ensure bucket permissions allow PUT operations

### Image Processing Errors
- Ensure Sharp is installed: `npm install sharp`
- Check file permissions

## Next Steps

- Read [README.md](./README.md) for full documentation
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment
- Customize styling in `app/globals.css`
- Add features as needed!
