# Attio CRM Integration

This module provides comprehensive integration with Attio CRM, enabling AI-powered sales assistance directly within the CRM workflow.

## Features

### 1. Contextual Intelligence
- **Real-time Analysis**: Automatically analyzes opportunity data, account information, and competitive landscape
- **Personality-Aware**: Provides insights in either Standard Agent or Jonny Sales personality styles
- **Multi-Source Intelligence**: Combines CRM data with sales intelligence tools and competitive analysis

### 2. Embedded Agent Interface
- **CRM Widget**: Embeddable component that surfaces directly within Attio deal pages
- **Tabbed Interface**: Organized coaching, competitive intelligence, account intelligence, and next steps
- **Real-time Updates**: Automatically refreshes when deal data changes

### 3. Real-time Coaching
- **Stage-Based Guidance**: Provides specific coaching based on deal stage progression
- **Competitive Alerts**: Automatic coaching when competitors are added to deals
- **Risk Assessment**: Identifies and provides mitigation strategies for at-risk deals

### 4. Webhook Integration
- **Live Updates**: Responds to real-time changes in opportunities, accounts, and activities
- **Automatic Intelligence**: Generates new coaching suggestions when deal context changes
- **Event Processing**: Handles opportunity updates, creations, and activity logging

## Configuration

### Environment Variables

```bash
# Attio CRM Integration
ATTIO_API_KEY="your-attio-api-key"
ATTIO_BASE_URL="https://api.attio.com/v2"
ATTIO_WEBHOOK_SECRET="your-attio-webhook-secret"
ATTIO_ENABLED="true"
```

### Webhook Setup

1. Configure webhook endpoint in Attio: `/api/attio/webhook`
2. Set webhook secret for security verification
3. Subscribe to events:
   - `opportunity.updated`
   - `opportunity.created`
   - `account.updated`
   - `activity.created`

## Usage

### Basic Intelligence Retrieval

```typescript
import { getOpportunityIntelligence } from '@/lib/attio/service'

// Get contextual intelligence for an opportunity
const intelligence = await getOpportunityIntelligence('opp_123', 'standard')

console.log(intelligence.coachingSuggestions)
console.log(intelligence.competitiveIntel)
console.log(intelligence.nextSteps)
```

### Embedded Widget

```tsx
import { AttioAgentWidget } from '@/components/attio/AttioAgentWidget'

function DealPage({ opportunityId }: { opportunityId: string }) {
  return (
    <div>
      {/* Your existing deal page content */}
      
      <AttioAgentWidget 
        opportunityId={opportunityId}
        personality="jonny_sales"
        embedded={true}
      />
    </div>
  )
}
```

### Coaching Suggestions

```typescript
import { getOpportunityCoaching } from '@/lib/attio/service'

// Get specific coaching suggestions
const coaching = await getOpportunityCoaching('opp_123', 'jonny_sales')

coaching.forEach(suggestion => {
  console.log(`${suggestion.title}: ${suggestion.description}`)
  console.log('Action items:', suggestion.actionItems)
})
```

## Intelligence Types

### Account Intelligence
- **Tech Stack**: Current technology infrastructure
- **Key Personnel**: Decision makers and contacts
- **Recent News**: Business developments and triggers
- **Competitors**: Known competitive landscape

### Competitive Intelligence
- **Threats**: Competitive disadvantages and risks
- **Advantages**: Unique selling propositions and strengths
- **Objections**: Common customer concerns and responses
- **Positioning**: Strategic messaging recommendations

### Coaching Suggestions
- **Competitive Intel**: Positioning against specific competitors
- **Objection Handling**: Responses to common concerns
- **Next Steps**: Recommended actions based on deal stage
- **Deal Risk**: Risk mitigation strategies for at-risk opportunities

## API Endpoints

### GET `/api/attio/opportunities/[id]`
Retrieves contextual intelligence for a specific opportunity.

**Query Parameters:**
- `personality`: `standard` | `jonny_sales` (default: `standard`)

**Response:**
```json
{
  "opportunityId": "opp_123",
  "accountIntel": {
    "techStack": ["Workday", "Salesforce"],
    "competitors": ["Zapier", "MuleSoft"],
    "keyPersonnel": [...],
    "recentNews": [...]
  },
  "competitiveIntel": {
    "threats": [...],
    "advantages": [...],
    "objections": [...],
    "positioning": [...]
  },
  "coachingSuggestions": [...],
  "nextSteps": [...]
}
```

### POST `/api/attio/webhook`
Handles real-time updates from Attio CRM.

**Headers:**
- `x-attio-signature`: Webhook signature for verification

**Supported Events:**
- `opportunity.updated`
- `opportunity.created`
- `account.updated`
- `activity.created`

## StackOne-Specific Features

### Workday Integration Focus
- **Technical Objections**: Specialized handling for Workday SOAP/REST complexity
- **Unified API Positioning**: Emphasizes StackOne's advantage over point-to-point integrations
- **AI Agent Enablement**: Highlights how unified APIs enable context-aware AI agents

### Competitive Positioning
- **vs. Zapier**: Focus on enterprise complexity and maintenance overhead
- **vs. MuleSoft**: Highlight developer experience and implementation speed
- **vs. Direct Integration**: Emphasize ongoing maintenance and security benefits

### Industry-Specific Intelligence
- **Integration Market**: Understanding of API integration landscape
- **AI Agent Trends**: Positioning StackOne as foundation for context-aware agents
- **Enterprise Requirements**: Focus on security, compliance, and scalability

## Testing

The integration includes comprehensive tests covering:

- **Service Layer**: API integration and intelligence generation
- **Integration Tests**: End-to-end workflow validation
- **Error Handling**: Graceful degradation and error recovery
- **Webhook Processing**: Real-time event handling

Run tests with:
```bash
npm test src/lib/attio
```

## Demo

A comprehensive demo is available at `/demo/attio-integration` showcasing:

- **Live Widget**: Interactive agent interface
- **Mock Data**: Realistic opportunity and account information
- **Personality Switching**: Compare Standard Agent vs. Jonny Sales
- **Real-time Updates**: Simulated webhook events and coaching updates

## Architecture

The Attio integration follows a layered architecture:

1. **Service Layer** (`AttioService`): Core API integration and business logic
2. **Component Layer** (`AttioAgentWidget`): React components for embedded UI
3. **API Layer** (`/api/attio/*`): Next.js API routes for client-server communication
4. **Webhook Layer** (`/api/attio/webhook`): Real-time event processing

## Security

- **API Key Management**: Secure storage and transmission of Attio credentials
- **Webhook Verification**: HMAC signature validation for webhook authenticity
- **Error Handling**: Graceful degradation without exposing sensitive information
- **Rate Limiting**: Respects Attio API rate limits and implements backoff strategies

## Future Enhancements

- **Advanced Analytics**: Deal outcome correlation with agent usage
- **Custom Coaching Rules**: Configurable coaching logic per organization
- **Multi-CRM Support**: Extension to other CRM platforms
- **Mobile Optimization**: Native mobile app integration
- **Bulk Operations**: Batch processing for large opportunity sets