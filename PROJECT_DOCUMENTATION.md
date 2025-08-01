# SensAI - AI-Powered Career Development Platform

## Project Overview

SensAI is a comprehensive career development platform built with Next.js 15, React, and Prisma that helps users prepare for job interviews, create resumes, generate cover letters, and track their career progress using AI-powered insights.

## Technology Stack

### Frontend

- **Next.js 15.4.4** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Component library
- **Clerk** - Authentication and user management
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Backend

- **Next.js API Routes** - Server-side API endpoints
- **Prisma** - Database ORM
- **PostgreSQL** - Database (via Prisma)
- **Google Generative AI (Gemini)** - AI content generation
- **Inngest** - Background job processing

### Authentication & Security

- **Clerk** - Complete authentication solution
- **Next.js Middleware** - Route protection
- **Server Actions** - Secure server-side operations

## Project Structure

```
sensai/
├── actions/                 # Server actions for data operations
│   ├── cover-letter.js     # Cover letter generation and management
│   ├── dashboard.js        # Dashboard insights and analytics
│   ├── interview.js        # Interview quiz generation and assessment
│   ├── resume.js          # Resume management and AI improvement
│   └── user.js            # User profile and onboarding
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   │   ├── sign-in/       # Sign in functionality
│   │   └── sign-up/       # Sign up functionality
│   ├── (main)/            # Main application pages
│   │   ├── ai-cover-letter/ # Cover letter generation
│   │   ├── dashboard/     # User dashboard
│   │   ├── interview/     # Interview preparation
│   │   ├── onboarding/    # User onboarding flow
│   │   └── resume/        # Resume builder
│   ├── api/               # API routes
│   └── lib/               # Utility libraries
├── components/            # Reusable UI components
│   └── ui/               # Shadcn/ui components
├── data/                 # Static data files
├── hooks/                # Custom React hooks
├── lib/                  # Core utilities
├── prisma/               # Database schema and migrations
└── public/               # Static assets
```

## Core Features

### 1. User Authentication & Onboarding

- **Clerk Integration**: Secure authentication with social login options
- **User Profile Creation**: Automatic user creation in database upon first login
- **Onboarding Flow**: Industry selection, experience level, skills, and bio setup
- **Profile Management**: Update user information and preferences

### 2. Interview Preparation

- **AI-Generated Quizzes**: Dynamic technical interview questions based on user's industry
- **Performance Tracking**: Score tracking and progress analytics
- **Personalized Feedback**: AI-generated improvement tips based on quiz performance
- **Question History**: Avoids repetition by tracking previous questions
- **Multiple Choice Format**: 4 options per question with explanations

### 3. Resume Builder

- **AI-Powered Enhancement**: Improve resume sections using Gemini AI
- **Industry-Specific Optimization**: Tailored content based on user's industry
- **Real-time Editing**: Live preview and editing capabilities
- **Professional Formatting**: Clean, professional resume templates

### 4. Cover Letter Generator

- **Job-Specific Generation**: Create cover letters for specific job postings
- **AI-Enhanced Content**: Professional, compelling content generation
- **Company Research Integration**: Context-aware letter writing
- **Template Management**: Save and reuse cover letter templates

### 5. Dashboard & Analytics

- **Industry Insights**: AI-generated market analysis and trends
- **Salary Information**: Industry-specific salary ranges and growth data
- **Skill Recommendations**: Personalized skill development suggestions
- **Progress Tracking**: Visual charts and statistics for career development

## Database Schema

### Core Models

#### User

```prisma
model User {
  id            String   @id @default(cuid())
  clerkUserId   String   @unique
  name          String
  email         String
  imageUrl      String?
  industry      String?
  experience    String?
  bio           String?
  skills        String[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  // Relations
  assessments   Assessment[]
  coverLetters  CoverLetter[]
  resume        Resume?
  industryInsight IndustryInsight?
}
```

#### Assessment

```prisma
model Assessment {
  id            String   @id @default(cuid())
  userId        String
  quizScore     Int
  questions     Json
  category      String
  improvementTip String?
  createdAt     DateTime @default(now())

  // Relations
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

#### CoverLetter

```prisma
model CoverLetter {
  id              String   @id @default(cuid())
  userId          String
  content         String
  jobDescription  String
  companyName     String
  jobTitle        String
  status          String
  createdAt       DateTime @default(now())

  // Relations
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

#### Resume

```prisma
model Resume {
  id        String   @id @default(cuid())
  userId    String   @unique
  content   Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

#### IndustryInsight

```prisma
model IndustryInsight {
  id                String   @id @default(cuid())
  industry          String   @unique
  salaryRanges      Json
  growthRate        Float
  demandLevel       String
  topSkills         String[]
  marketOutlook     String
  keyTrends         String[]
  recommendedSkills String[]
  lastUpdated       DateTime @default(now())
  nextUpdate        DateTime

  // Relations
  users             User[]
}
```

## Key API Endpoints & Server Actions

### Authentication

- **Clerk Integration**: Handles all authentication flows
- **User Creation**: Automatic user creation in database upon first login
- **Session Management**: Secure session handling with Clerk

### Interview Module

- `generateQuiz()`: Creates AI-generated interview questions
- `saveQuizResult()`: Saves quiz results and generates improvement tips
- `getAssessments()`: Retrieves user's assessment history

### Resume Module

- `saveResume()`: Saves or updates user's resume
- `getResume()`: Retrieves user's resume
- `improveWithAI()`: AI-powered resume enhancement

### Cover Letter Module

- `generateCoverLetter()`: Creates AI-generated cover letters
- `getCoverLetters()`: Retrieves user's cover letter history
- `getCoverLetter(id)`: Gets specific cover letter
- `deleteCoverLetter(id)`: Deletes a cover letter

### Dashboard Module

- `getIndustryInsights()`: Retrieves industry-specific insights
- `generateAIInsights()`: Creates AI-generated industry analysis

### User Module

- `updateUser()`: Updates user profile information
- `getUserOnboardingStatus()`: Checks user onboarding completion

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://..."

# Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_..."
CLERK_SECRET_KEY="sk_..."

# AI Services
GEMINI_API_KEY="..."

# Background Jobs
INNGEST_EVENT_KEY="..."
INNGEST_SIGNING_KEY="..."
```

## Development Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Clerk account
- Google AI Studio account

### Installation

```bash
# Clone repository
git clone <repository-url>
cd sensai

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# Set up database
npx prisma generate
npx prisma db push

# Run development server
npm run dev
```

## Testing Scenarios

### User Registration & Onboarding

1. **New User Sign Up**: Test Clerk authentication flow
2. **User Creation**: Verify automatic user creation in database
3. **Onboarding Flow**: Complete industry selection and profile setup
4. **Profile Updates**: Modify user information

### Interview Preparation

1. **Quiz Generation**: Generate AI-powered interview questions
2. **Quiz Taking**: Complete interview quizzes
3. **Score Tracking**: Verify score calculation and storage
4. **Performance Analytics**: View assessment history and charts
5. **Improvement Tips**: Receive AI-generated feedback

### Resume Builder

1. **Resume Creation**: Create new resume
2. **AI Enhancement**: Use AI to improve resume sections
3. **Resume Updates**: Modify existing resume
4. **Resume Retrieval**: Access saved resume

### Cover Letter Generator

1. **Cover Letter Creation**: Generate AI-powered cover letters
2. **Job-Specific Content**: Create letters for specific job postings
3. **Cover Letter Management**: View, edit, and delete cover letters
4. **Template Reuse**: Save and reuse letter templates

### Dashboard & Analytics

1. **Industry Insights**: View AI-generated market analysis
2. **Salary Information**: Access industry-specific salary data
3. **Skill Recommendations**: Receive personalized skill suggestions
4. **Progress Tracking**: Monitor career development progress

## Error Handling

### Common Issues Fixed

1. **User Not Found Error**: Automatic user creation for new Clerk users
2. **Database Connection**: Proper Prisma client initialization
3. **AI Service Errors**: Graceful fallbacks for AI generation failures
4. **Authentication Errors**: Proper Clerk integration and session handling

### Error Recovery

- **Graceful Degradation**: Fallback content when AI services fail
- **User-Friendly Messages**: Clear error messages for users
- **Logging**: Comprehensive error logging for debugging
- **Retry Mechanisms**: Automatic retries for transient failures

## Performance Considerations

### Optimization Strategies

1. **Database Indexing**: Proper indexes on frequently queried fields
2. **Caching**: Industry insights caching to reduce AI API calls
3. **Lazy Loading**: Component and data lazy loading
4. **Image Optimization**: Next.js image optimization
5. **Code Splitting**: Automatic code splitting with Next.js

### Scalability

- **Database Design**: Efficient schema design for scalability
- **API Rate Limiting**: Proper rate limiting for AI services
- **Background Processing**: Inngest for heavy AI operations
- **CDN Integration**: Static asset delivery optimization

## Security Measures

### Data Protection

1. **Authentication**: Secure Clerk-based authentication
2. **Authorization**: Server-side authorization checks
3. **Data Validation**: Input validation with Zod schemas
4. **SQL Injection Prevention**: Prisma ORM protection
5. **XSS Prevention**: React's built-in XSS protection

### Privacy

- **User Data**: Secure storage and handling of user information
- **AI Data**: Secure transmission to AI services
- **Session Management**: Secure session handling
- **Environment Variables**: Secure credential management

## Deployment

### Production Setup

1. **Database**: PostgreSQL on cloud provider
2. **Application**: Vercel or similar platform
3. **Environment**: Production environment variables
4. **Monitoring**: Error tracking and performance monitoring
5. **Backup**: Regular database backups

### CI/CD Pipeline

- **Code Quality**: ESLint and Prettier
- **Testing**: Automated testing pipeline
- **Deployment**: Automated deployment on push
- **Monitoring**: Health checks and uptime monitoring

## Future Enhancements

### Planned Features

1. **Job Application Tracking**: Track job applications and status
2. **Networking Tools**: Professional networking features
3. **Skill Assessment**: Comprehensive skill evaluation
4. **Mentorship Platform**: Connect with industry mentors
5. **Mobile App**: Native mobile application
6. **Advanced Analytics**: More detailed career insights
7. **Integration APIs**: Connect with job boards and LinkedIn

### Technical Improvements

1. **Real-time Features**: WebSocket integration for live updates
2. **Advanced AI**: More sophisticated AI models and features
3. **Performance Optimization**: Further performance improvements
4. **Accessibility**: Enhanced accessibility features
5. **Internationalization**: Multi-language support

## Support & Maintenance

### Documentation

- **API Documentation**: Comprehensive API documentation
- **User Guides**: Step-by-step user guides
- **Developer Docs**: Technical documentation for developers
- **Troubleshooting**: Common issues and solutions

### Monitoring

- **Error Tracking**: Comprehensive error monitoring
- **Performance Monitoring**: Application performance tracking
- **User Analytics**: User behavior and feature usage
- **Health Checks**: System health monitoring

This documentation provides a comprehensive overview of the SensAI platform, covering all major aspects from technical architecture to user features and testing scenarios. It can be used effectively with Testsprite for comprehensive testing of the application.
