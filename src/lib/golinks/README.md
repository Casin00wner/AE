# GoLinks Integration

The GoLinks integration provides smart navigation and contextual resource recommendations for sales teams. It enables dynamic creation and management of internal links while tracking usage effectiveness.

## Features

### Core Functionality
- **Dynamic Link Creation**: Create and manage go/ links for internal resources
- **Contextual Recommendations**: Surface relevant resources based on sales context
- **Smart Navigation**: Quick access to battle cards, technical docs, and sales materials
- **Usage Tracking**: Monitor resource effectiveness and adoption
- **Personality-Aware Delivery**: Recommendations adapted to agent personality (Standard vs Jonny Sales)

### Integration Points
- **Attio CRM**: Embedded widgets in deal pages
- **Sales Context Awareness**: Adapts to deal stage, competitors, industry
- **Resource Management**: Centralized management of internal documentation
- **Analytics Dashboard**: Track usage patterns and effectiveness

## Architecture

### Service Layer (`GoLinksService`)
- Manages CRUD operations for GoLinks
- Provides contextual search and recommendations
- Tracks usage metrics and effectiveness
- Calculates relevance scores based on context

### Components
- **GoLinksManager**: Full-featured management interface
- **ContextualGoLinksWidget**: Compact widget for contextual recommendations
- **AttioGoLinksWidget**: Specialized widget for Attio CRM integration

### Data Models
- **GoLink**: Core link entity with metadata and context
- **ResourceRecommendation**: Contextual recommendations with personality delivery
- **SalesContext**: Current sales situation and context
- **GoLinkAnalytics**: Usage statistics and effectiveness metrics

## Usage Examples

### Basic GoLink Creation
```typescript
import { goLinksService } from '@/lib/golinks';

const goLink = await goLinksService.createGoLink({
  shortName: 'workday-battle-card',
  fullUrl: 'https://internal.stackone.com/battle-cards/workday',
  description: 'Comprehensive battle card for Workday competition',
  category: 'competitive',
  relevantContexts: ['workday', 'hris', 'demo', 'proposal'],
  tags: ['workday', 'competitive', 'integration']
}, 'user-id');
```

### Contextual Recommendations
```typescript
const context = {
  dealStage: 'demo',
  competitors: ['workday'],
  industry: 'enterprise',
  aeId: 'ae-001'
};

const recommendations = await goLinksService.getContextualRecommendations(context);
```

### Usage Tracking
```typescript
await goLinksService.trackUsage('workday-battle-card', 'ae-001', context);
await goLinksService.recordFeedback('workday-battle-card', 'ae-001', 'helpful');
```

## StackOne-Specific Implementation

### Sample GoLinks
- `go/workday-battle-card` - Workday competitive positioning
- `go/zapier-comparison` - Zapier vs StackOne comparison
- `go/api-security-guide` - Enterprise API security documentation
- `go/demo-script-hris` - HRIS demo script and talking points
- `go/roi-calculator` - Integration cost savings calculator

### Contextual Intelligence
The system provides intelligent recommendations based on:
- **Deal Stage**: Different resources for prospecting vs negotiation
- **Competitors**: Specific battle cards and positioning guides
- **Industry**: Vertical-specific case studies and use cases
- **Pain Points**: Targeted objection handling and technical docs

### Personality-Specific Delivery
- **Standard Agent**: Professional, structured recommendations
- **Jonny Sales**: Street-smart, direct advice with personality

Example:
```typescript
// Standard Agent
"Here's our comprehensive guide for handling Workday integration objections with proven talking points."

// Jonny Sales  
"Look, everyone thinks they can just build their own Workday integration. Here's why that's a $200K mistake waiting to happen."
```

## Integration with Other Systems

### Attio CRM Integration
- Embedded widgets in deal pages
- Contextual resources based on opportunity data
- Automatic tracking of resource usage per deal

### Sales Intelligence Integration
- Leverages competitor and tech stack data
- Provides relevant resources based on customer profile
- Tracks effectiveness across different customer segments

### Analytics and ROI Measurement
- Resource usage correlation with deal outcomes
- Effectiveness scoring based on user feedback
- Team adoption and retention metrics

## Testing

The GoLinks integration includes comprehensive tests:
- **Unit Tests**: Core service functionality
- **Integration Tests**: Cross-system interactions
- **Scenario Tests**: StackOne-specific use cases

Run tests with:
```bash
npm test src/lib/golinks/__tests__/
```

## Demo

Access the interactive demo at `/demo/golinks-integration` to see:
- Contextual widget behavior
- Attio CRM integration preview
- Full management interface
- Different personality deliveries

## Requirements Fulfilled

This implementation addresses the following requirements from the specification:

**Requirement 14.2**: "WHEN I need resources or documentation THEN the agent SHALL provide relevant go/ links and internal resources based on my current deal context and sales stage"

**Requirement 14.5**: "WHEN I need to access internal resources THEN the agent SHALL create and suggest contextual go/ links for battle cards, technical docs, and sales materials"

**Requirement 14.6**: "WHEN I complete agent-suggested actions THEN the system SHALL track correlation between agent usage and deal outcomes to measure effectiveness"

The system provides smart navigation, contextual recommendations, and comprehensive usage tracking to support sales teams with the right resources at the right time.