# SensAI - AI-Powered Career Development Platform

SensAI is a comprehensive career development platform that leverages artificial intelligence to help users prepare for job interviews, create professional resumes, generate compelling cover letters, and track their career progress with data-driven insights.

## 🚀 Features

### 📊 **Interview Preparation**

- **AI-Generated Quizzes**: Dynamic technical interview questions tailored to your industry
- **Performance Analytics**: Track your quiz scores and progress over time
- **Personalized Feedback**: Receive AI-generated improvement tips based on your performance
- **Question History**: Avoid repetition with smart question tracking
- **Industry-Specific Content**: Questions customized for your chosen industry

### 📝 **Resume Builder**

- **AI-Powered Enhancement**: Improve resume sections using Google's Gemini AI
- **Industry Optimization**: Tailored content based on your specific industry
- **Real-time Preview**: Live editing with instant preview
- **Professional Templates**: Clean, ATS-friendly resume formats
- **Smart Suggestions**: AI recommendations for better content

### ✉️ **Cover Letter Generator**

- **Job-Specific Creation**: Generate cover letters for specific job postings
- **AI-Enhanced Content**: Professional, compelling content generation
- **Company Research**: Context-aware letter writing
- **Template Management**: Save and reuse cover letter templates
- **Multiple Formats**: Various cover letter styles and approaches

### 📈 **Dashboard & Analytics**

- **Industry Insights**: AI-generated market analysis and trends
- **Salary Information**: Industry-specific salary ranges and growth data
- **Skill Recommendations**: Personalized skill development suggestions
- **Progress Tracking**: Visual charts and statistics for career development
- **Market Outlook**: Current industry trends and future predictions

### 🔐 **User Management**

- **Secure Authentication**: Powered by Clerk with social login options
- **Profile Management**: Complete user profile with industry, skills, and experience
- **Onboarding Flow**: Guided setup process for new users
- **Data Privacy**: Secure handling of all user information

## 🛠️ Tech Stack

### **Frontend**

- **Next.js 15.4.4** - React framework with App Router and Turbopack
- **React 19.1.0** - Latest React with concurrent features
- **Tailwind CSS 4** - Utility-first CSS framework
- **Shadcn/ui** - Modern component library built on Radix UI
- **Radix UI** - Accessible, unstyled UI primitives
- **React Hook Form** - Performant forms with easy validation
- **Zod** - TypeScript-first schema validation

### **Backend & Database**

- **Next.js API Routes** - Server-side API endpoints
- **Prisma 6.13.0** - Type-safe database ORM
- **PostgreSQL** - Robust relational database
- **Prisma Accelerate** - Database connection pooling

### **AI & External Services**

- **Google Generative AI (Gemini)** - Advanced AI content generation
- **Inngest** - Background job processing and task scheduling

### **Authentication & Security**

- **Clerk** - Complete authentication solution with social logins
- **Next.js Middleware** - Route protection and security
- **Server Actions** - Secure server-side operations

### **UI/UX Libraries**

- **Lucide React** - Beautiful, customizable icons
- **Recharts** - Composable charting library
- **Sonner** - Toast notifications
- **React Spinners** - Loading animations
- **Next Themes** - Dark/light mode support
- **Date-fns** - Modern date utility library

### **Development Tools**

- **ESLint** - Code linting and quality
- **TypeScript** - Type safety (via tsx)
- **Turbopack** - Fast bundler for development
- **PostCSS & Autoprefixer** - CSS processing

## 🏗️ Project Structure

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

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Clerk account for authentication
- Google AI Studio account for Gemini API

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd sensai
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Configure the following variables in `.env.local`:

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

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

## 📚 Key Features in Detail

### **Smart Interview Preparation**

- Generate industry-specific technical questions
- Track performance with detailed analytics
- Receive personalized improvement suggestions
- Avoid question repetition with smart tracking

### **AI-Enhanced Resume Building**

- Use AI to improve resume content and formatting
- Industry-specific optimization recommendations
- Real-time preview and editing
- Professional, ATS-friendly templates

### **Intelligent Cover Letter Generation**

- Create job-specific cover letters
- AI-powered content enhancement
- Company and role-specific customization
- Template management and reuse

### **Comprehensive Dashboard**

- Industry insights and market analysis
- Salary information and growth trends
- Personalized skill recommendations
- Visual progress tracking

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Database Management

- `npx prisma studio` - Open Prisma Studio for database management
- `npx prisma generate` - Generate Prisma client
- `npx prisma db push` - Push schema changes to database
- `npx prisma migrate dev` - Create and apply migrations

## 🌟 Why SensAI?

- **AI-Powered**: Leverages cutting-edge AI for personalized career guidance
- **Industry-Focused**: Tailored content for specific industries and roles
- **User-Friendly**: Intuitive interface with guided workflows
- **Secure**: Enterprise-grade security with Clerk authentication
- **Scalable**: Built with modern technologies for performance and growth
- **Comprehensive**: All-in-one platform for career development

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For support, email amolr778899@gmail.com or you can connect with me on LINKEDIN

---

**Built with ❤️ using Next.js, React, and AI**
eployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
