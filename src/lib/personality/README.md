# Agent Personality System

The Agent Personality System provides dual personality modes for the AE Productivity Agent, allowing users to choose between professional guidance and street-smart sales wisdom.

## Overview

The system implements two distinct agent personalities:

1. **Standard Agent**: Professional, supportive, structured guidance focused on best practices
2. **Jonny Sales**: Direct, experienced "old sales dog" with street-smart wisdom and Hunter S. Thompson-inspired honesty

## Architecture

```
src/lib/personality/
├── types.ts           # Core type definitions
├── base.ts            # Base personality class
├── standard.ts        # Standard Agent implementation
├── jonny-sales.ts     # Jonny Sales implementation
├── service.ts         # Personality management service
├── index.ts           # Main exports
├── demo.ts            # Demo/testing utilities
└── __tests__/         # Comprehensive test suite
```

## Key Features

### Personality Types

#### Standard Agent
- **Tone**: Professional, supportive, structured
- **Communication Style**: Clear, methodical, encouraging
- **Approach**: Best practices focused, process-oriented
- **Best For**: New AEs, complex technical discussions, formal interactions

#### Jonny Sales
- **Tone**: Direct, experienced, confident but approachable
- **Communication Style**: Conversational, practical, cuts through BS
- **Approach**: Real-world wisdom, battle-tested tactics
- **Signature Mantras**:
  - "Better to be a smart ass than a dumb ass"
  - "SW SW SW - Some will, some won't, so what!"
  - "An unexamined life is not worth living"
- **Best For**: Experienced AEs, tough objections, competitive situations

### Context Awareness

The system adapts responses based on:
- **Question Type**: glossary, competitive, objection, technical, general
- **Deal Stage**: discovery, evaluation, negotiation, closing
- **Customer Context**: industry, size, urgency level
- **Competitive Landscape**: mentioned competitors

### Response Generation

Each personality generates structured responses with:
- **Content**: Contextually appropriate advice and information
- **Tone**: Personality-specific communication style
- **Confidence**: Numerical confidence score (0-100)
- **Suggestions**: Actionable next steps

## Usage

### Basic Setup

```typescript
import { AgentPersonalityService } from '@/lib/personality';

const service = new AgentPersonalityService();
const userId = 'user-123';
```

### Personality Selection

```typescript
// Switch to Jonny Sales
service.switchPersonality(userId, 'jonny_sales');

// Get current personality
const currentPersonality = service.getUserPersonality(userId);
```

### Response Generation

```typescript
import { SalesContext } from '@/lib/personality/types';

const context: SalesContext = {
  questionType: 'competitive',
  competitorMentioned: 'Zapier',
  dealStage: 'evaluation'
};

const response = service.getPersonalityResponse(
  userId,
  'How do we compete against Zapier?',
  context
);

console.log(response.content);  // Personality-specific response
console.log(response.tone);     // 'professional' or 'conversational'
console.log(response.confidence); // 85
```

### Greetings and Encouragement

```typescript
// Get personality-specific greeting
const greeting = service.getGreeting(userId);

// Get contextual encouragement
const encouragement = service.getEncouragement(userId, {
  dealStage: 'closing'
});
```

### Objection Handling

```typescript
const objectionResponse = service.handleObjection(
  userId,
  'Your solution is too expensive',
  {
    questionType: 'objection',
    dealStage: 'negotiation'
  }
);

console.log(objectionResponse.suggestions); // Actionable advice
```

## React Components

### PersonalitySelector

```typescript
import { PersonalitySelector } from '@/components/personality';

<PersonalitySelector
  userId={userId}
  onPersonalityChange={(personality) => {
    console.log('Switched to:', personality);
  }}
/>
```

### AgentChat

```typescript
import { AgentChat } from '@/components/personality';

<AgentChat
  userId={userId}
  personality="jonny_sales"
/>
```

## Testing

The system includes comprehensive tests:

```bash
npm test src/lib/personality
```

Test categories:
- **Unit Tests**: Individual personality classes
- **Service Tests**: Personality management and switching
- **Integration Tests**: End-to-end workflows
- **Voice Consistency**: Personality characteristic validation

## Customization

### Personality Settings

```typescript
import { PersonalitySettings } from '@/lib/personality/types';

const settings: PersonalitySettings = {
  irreverenceLevel: 7,        // 1-10 for Jonny Sales
  professionalismLevel: 8,    // 1-10 for Standard Agent
  useMantraFrequency: 3,      // How often Jonny uses mantras
  contextualDepth: 'detailed' // brief | detailed | comprehensive
};

service.customizePersonality(userId, settings);
```

### Adding New Personalities

1. Create new personality class extending `BasePersonality`
2. Implement required methods: `generateResponse`, `getGreeting`, `getEncouragement`, `handleObjection`
3. Register in `AgentPersonalityService` constructor
4. Add to `PersonalityType` union type

## StackOne-Specific Features

The system includes StackOne-specific competitive intelligence:

- **Unified API Positioning**: Emphasizes StackOne's role as foundation for context-aware AI agents
- **Workday Integration**: Highlights complex enterprise system handling
- **Competitive Analysis**: Addresses Zapier, MuleSoft, Workato positioning
- **Technical Objections**: Handles SOAP vs REST, authentication complexity

## Voice Characteristics

### Standard Agent Examples

> "Based on your customer's industry and deal size, I recommend highlighting our ROI calculator and enterprise security features. Here are three proven talking points..."

> "I understand this objection. Let me provide a structured approach to address this concern professionally..."

### Jonny Sales Examples

> "Look, everyone's building AI agents these days, but here's what they're missing - context. While your competitors are still trying to figure out Workday's SOAP APIs, StackOne customers are building agents that can actually access real business data."

> "Here's the thing about price objections - they're usually about value, not money. SW SW SW - Some will, some won't, so what!"

## Requirements Fulfilled

This implementation satisfies **Requirement 2.6** from the specifications:

- ✅ Personality interface and base classes
- ✅ Standard Agent and Jonny Sales implementations  
- ✅ Personality-specific response templates and tone modifiers
- ✅ Personality selection and switching functionality
- ✅ Comprehensive unit tests for voice consistency
- ✅ Context-aware response generation
- ✅ Multi-user support with independent personality preferences

## Future Enhancements

- Personality learning from user feedback
- Custom personality creation
- Voice synthesis integration
- Advanced context understanding
- Team-wide personality analytics