# Sales Intelligence Integration

This module provides comprehensive sales intelligence capabilities by integrating with multiple data providers including ZoomInfo, Cognism, and Apollo. It's designed specifically for the AE Productivity Agent to help Account Executives with prospect research, competitive analysis, and trigger event monitoring.

## Features

### 🔍 Company Tech Stack Analysis
- Comprehensive technology stack discovery
- StackOne relevance scoring for each technology
- Integration opportunity assessment
- Competitive threat identification

### ⚔️ Competitive Intelligence
- Current vendor identification and analysis
- Competitive vulnerability assessment
- Win probability calculation
- Strategic recommendations tailored for StackOne

### 📡 Business Trigger Events
- Real-time monitoring of business events
- StackOne relevance scoring
- Automated action suggestions
- Priority-based filtering

### 👥 Contact Intelligence
- Decision-maker identification
- Influence mapping
- Recent activity tracking
- Contact enrichment

## Supported Providers

### ZoomInfo
- **Strengths**: Comprehensive US market coverage, detailed technology data
- **Best for**: Enterprise accounts, technology stack analysis
- **Rate Limits**: 100 requests/minute

### Cognism
- **Strengths**: European market focus, GDPR compliance
- **Best for**: European prospects, compliance-sensitive accounts
- **Rate Limits**: 50 requests/minute

### Apollo
- **Strengths**: High rate limits, good B2B coverage
- **Best for**: High-volume prospecting, contact enrichment
- **Rate Limits**: 200 requests/minute

## Configuration

Set up your API keys in the environment:

```bash
# Sales Intelligence APIs
ZOOMINFO_API_KEY="your-zoominfo-api-key"
COGNISM_API_KEY="your-cognism-api-key"
APOLLO_API_KEY="your-apollo-api-key"
```

## Usage

### Basic Service Usage

```typescript
import { salesIntelligenceService } from '@/lib/sales-intelligence';

// Get company tech stack with StackOne relevance scoring
const techStack = await salesIntelligenceService.getCompanyTechStack('example.com');

// Get competitive analysis
const competitive = await salesIntelligenceService.getCompetitiveAnalysis('company-id');

// Get trigger events
const triggers = await salesIntelligenceService.getTriggerEvents('company-id', {
  relevanceThreshold: 0.7,
  priority: ['high', 'medium']
});

// Get contact intelligence
const contact = await salesIntelligenceService.getContactIntelligence('contact-id');
```

### API Endpoints

The module exposes REST API endpoints:

- `GET /api/sales-intelligence/company/[domain]` - Tech stack analysis
- `GET /api/sales-intelligence/competitive-analysis/[companyId]` - Competitive insights
- `GET /api/sales-intelligence/triggers/[companyId]` - Trigger events
- `GET /api/sales-intelligence/contact/[contactId]` - Contact intelligence

### React Components

```typescript
import { SalesIntelligenceDashboard } from '@/components/sales-intelligence/SalesIntelligenceDashboard';

<SalesIntelligenceDashboard 
  companyDomain="prospect.com"
  companyId="company-123"
/>
```

## StackOne-Specific Features

### Technology Relevance Scoring

The system automatically scores technologies based on StackOne's integration capabilities:

- **High Relevance (0.8-1.0)**: Workday, Salesforce, SharePoint, HRIS systems
- **Medium Relevance (0.4-0.7)**: CRM, ERP, document management
- **Low Relevance (0.0-0.3)**: Design tools, non-integration technologies

### Competitive Analysis

Identifies and analyzes key competitors:

- **Zapier**: Low-code integration platform
- **MuleSoft**: Enterprise integration platform  
- **Workato**: Automation platform
- **Direct integrations**: Custom API implementations

### Trigger Event Prioritization

Events are prioritized based on StackOne relevance:

- **High Priority**: Integration projects, Workday implementations, API modernization
- **Medium Priority**: Digital transformation, system migrations, funding rounds
- **Low Priority**: General business news, non-technical events

## Sample Data

When API keys are not configured, the system uses comprehensive sample data for demonstration:

- Sample company profiles with realistic technology stacks
- Competitive analysis scenarios
- Business trigger events with StackOne-relevant context
- Contact profiles with decision-maker analysis

## Testing

```bash
npm test src/lib/sales-intelligence/__tests__/
```

The test suite includes:
- Unit tests for all providers
- Integration tests for the main service
- Mock data for reliable testing
- Error handling scenarios

## Error Handling

The service implements robust error handling:

- **Provider Fallback**: If one provider fails, tries the next
- **Graceful Degradation**: Returns sample data if all providers fail
- **Rate Limiting**: Respects provider rate limits
- **Caching**: Reduces API calls with intelligent caching

## Performance

- **Caching**: 60-minute cache for company data
- **Rate Limiting**: Automatic rate limit compliance
- **Parallel Processing**: Concurrent provider requests where possible
- **Lazy Loading**: Data fetched only when needed

## Security

- API keys stored securely in environment variables
- No sensitive data logged
- GDPR-compliant data handling (especially with Cognism)
- Secure API endpoints with proper validation

## Demo

Visit `/demo/sales-intelligence` to see the full functionality in action with sample data.

## Roadmap

- [ ] Additional provider integrations (6sense, Bombora, Clearbit)
- [ ] Real-time webhook support for trigger events
- [ ] Advanced AI-powered lead scoring
- [ ] Integration with CRM systems (Attio, Salesforce)
- [ ] Automated outreach suggestions
- [ ] ROI tracking and analytics