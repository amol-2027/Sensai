# Environment Variables Setup Guide

## Required Environment Variables

### 1. Database (Neon PostgreSQL)

```bash
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require"
```

### 2. Clerk Authentication

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

### 3. Google Gemini AI

```bash
GEMINI_API_KEY="your-gemini-api-key"
```

## Local Development Setup

1. Create a `.env.local` file in your project root:

```bash
# Database
DATABASE_URL="your-neon-database-url"

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your-clerk-publishable-key"
CLERK_SECRET_KEY="your-clerk-secret-key"

# Gemini AI
GEMINI_API_KEY="your-gemini-api-key"
```

2. Run database setup:

```bash
npm run db:push
npm run db:init
```

## Vercel Deployment Setup

1. Go to your Vercel project dashboard
2. Navigate to Settings > Environment Variables
3. Add the following variables:

### Production Environment Variables

- `DATABASE_URL` - Your Neon database connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Your Clerk publishable key
- `CLERK_SECRET_KEY` - Your Clerk secret key
- `GEMINI_API_KEY` - Your Gemini API key

### Preview Environment Variables (Optional)

- Same as production for testing

## Testing Your Setup

1. **Health Check**: Visit `/api/health` to test all connections
2. **Database Test**: Run `npm run db:init` to test database connectivity
3. **Local Test**: Run `npm run dev` and check console for connection logs

## Common Issues & Solutions

### Database Connection Issues

- Ensure your Neon database is active
- Check if the connection string is correct
- Verify SSL mode is set to `require`
- Make sure the database user has proper permissions

### Clerk Authentication Issues

- Ensure the domain is added to Clerk's allowed origins
- Check if the keys are for the correct environment (test/production)
- Verify the keys are properly copied without extra spaces

### Gemini AI Issues

- Ensure the API key is valid and has sufficient quota
- Check if the API key is for the correct model (gemini-1.5-flash)

## Troubleshooting Commands

```bash
# Test database connection
npm run db:init

# Push schema to database
npm run db:push

# Generate Prisma client
npm run db:generate

# Open Prisma Studio (local only)
npm run db:studio
```

## Security Notes

- Never commit `.env.local` to version control
- Use different keys for development and production
- Regularly rotate your API keys
- Monitor your API usage and costs
