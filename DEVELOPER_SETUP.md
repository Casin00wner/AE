# Developer Setup Guide

## Quick Start for New Developers

### Prerequisites
- Node.js 18+ (download from https://nodejs.org)
- Git
- A code editor (VS Code recommended)

### 1. Get the Code
```bash
# Clone the repository (replace with actual repo URL)
git clone <repository-url>
cd ae-productivity-agent

# Or if receiving as a zip file, extract and navigate to the folder
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Open in Browser
Go to `http://localhost:3000`

## What You'll See

The application includes several demo pages you can test immediately:

- **StackOne Glossary**: `http://localhost:3000/demo/stackone-glossary`
- **Competitive Intelligence**: `http://localhost:3000/demo/competitive-intelligence`
- **Learning Coaches**: `http://localhost:3000/demo/chop-it-up`
- **CRM Integration**: `http://localhost:3000/demo/attio-integration`
- **Analytics Dashboard**: `http://localhost:3000/demo/analytics`

## Project Structure

```
├── src/
│   ├── app/                 # Next.js pages and API routes
│   ├── components/          # React components
│   ├── lib/                # Utilities and services
│   └── __tests__/          # Test files
├── .kiro/specs/            # Feature specifications
├── deployment/             # Deployment scripts
└── docs/                   # Documentation
```

## Key Features to Explore

1. **Dual Personalities**: Switch between Standard Agent and Jonny Sales
2. **Interactive Learning**: Try the "Chop It Up" coaching sessions
3. **Competitive Intelligence**: Get "Haterade" market feedback
4. **Analytics**: Monitor usage and performance metrics

## Development Commands

```bash
# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Start production server
npm start
```

## Environment Setup (Optional)

For full functionality, you can set up environment variables:

1. Copy `.env.example` to `.env.local`
2. Add your API keys (OpenAI, StackOne, etc.)
3. Configure database connection

But the demo pages work without any environment setup!

## Need Help?

- Check the `QUICK_START_GUIDE.md` for user-focused instructions
- Review `GETTING_STARTED.md` for feature overview
- Look at the specs in `.kiro/specs/` for detailed requirements
- The application itself can answer questions - just ask it!

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Test thoroughly
4. Submit a pull request

This is a production-ready AI sales companion specifically designed for StackOne AEs. Have fun exploring!