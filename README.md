# AE Productivity Agent

An AI-powered productivity agent designed to help Account Executives quickly ramp up and continuously improve their sales performance. The system combines glossary functionality with contextual sales assistance, competitive intelligence, customer insights, and ongoing coaching.

## Features

- **Knowledge Foundation**: Comprehensive glossary with sales context and usage examples
- **Dual Agent Personalities**: Choose between Standard Agent (professional) or Jonny Sales (street-smart)
- **Customer Intelligence**: Upload and process customer-specific materials for personalized guidance
- **Sales Intelligence Integration**: Connect with ZoomInfo, Cognism, Apollo for prospect research
- **Gamified Learning**: XP system, badges, and progress tracking
- **Competitive Intelligence**: Unfiltered market feedback through "Haterade" feature
- **Interactive Learning**: "Chop It Up" sessions with three unique personality coaches
- **Peer Content Creation**: Community-driven knowledge sharing platform

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with credentials provider
- **File Processing**: StackOne Documents API integration
- **AI**: OpenAI integration for agent personalities

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- StackOne API key (for document processing)
- OpenAI API key (for AI agent functionality)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ae-productivity-agent
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
- Database connection string
- NextAuth secret and URL
- StackOne API key
- OpenAI API key
- Sales intelligence API keys (optional)

4. Set up the database:
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations (for production)
npm run db:migrate
```

5. Start the development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Database Schema

The application uses the following main models:

- **User**: AE user accounts with role-based access
- **CustomerIntelligence**: Customer-specific materials and processed insights
- **Document**: File storage and processing status
- **GlossaryTerm**: Knowledge base terms with sales context
- **LearningProgress**: Gamification and skill tracking
- **UserAnalytics**: Usage metrics and performance correlation
- **PeerContent**: Community-generated content
- **CompetitiveIntel**: Market feedback and competitive insights

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Sign in user (handled by NextAuth)

### Protected Routes
All routes under `/dashboard` and `/onboarding` require authentication.

## Development

### Database Management

```bash
# View database in Prisma Studio
npm run db:studio

# Reset database (development only)
npx prisma db push --force-reset

# Generate new migration
npx prisma migrate dev --name <migration-name>
```

### Code Structure

```
src/
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   ├── auth/           # Authentication pages
│   ├── dashboard/      # Protected dashboard pages
│   └── onboarding/     # Customer intelligence setup
├── components/         # Reusable React components
├── lib/               # Utility functions and configurations
│   ├── auth.ts        # NextAuth configuration
│   ├── prisma.ts      # Database client
│   └── config.ts      # Environment configuration
└── types/             # TypeScript type definitions
```

## Deployment

1. Set up production database (PostgreSQL)
2. Configure environment variables in production
3. Run database migrations:
```bash
npx prisma migrate deploy
```
4. Build and deploy the application

## Contributing

1. Follow the existing code style and patterns
2. Add tests for new functionality
3. Update documentation as needed
4. Ensure all environment variables are documented

## License

This project is proprietary software for StackOne's internal use.