# Expert Content Curation System

The Expert Content Curation System provides AEs with curated insights from industry experts like Todd Janzen (sales engineering) and Seth Godin (marketing), delivering personality-filtered content recommendations based on current challenges and learning needs.

## Features

### SME Profile Management
- Create and manage Subject Matter Expert profiles
- Verification system for content quality assurance
- Expert statistics and performance tracking

### Content Curation
- Support for multiple content types (podcasts, articles, videos, books, whitepapers, case studies)
- Comprehensive metadata including topics, skill levels, and sales relevance
- Content verification and quality control

### Intelligent Recommendations
- Context-aware content recommendations based on:
  - Current sales challenges
  - Recent topics of interest
  - Deal context (stage, competitors, industry)
  - Skill level and learning goals
- Personality-filtered delivery with contextual commentary

### Engagement Tracking
- Track user interactions with content (views, likes, bookmarks, completions)
- Measure content effectiveness and application rates
- User feedback collection and analysis

### Personality-Specific Commentary

#### Standard Agent
- Professional, structured guidance
- Best practices focused approach
- Clear, methodical explanations

#### Jonny Sales
- Direct, experienced "old sales dog" perspective
- Practical, battle-tested advice
- Signature mantras and Hunter S. Thompson-inspired honesty

## Usage

### Basic Setup

```typescript
import { expertContentService } from '@/lib/expert-content/service';

// Create SME profile
const sme = await expertContentService.createSMEProfile({
  name: 'Todd Janzen',
  title: 'Sales Engineering Expert',
  expertise: ['sales engineering', 'technical sales'],
  bio: 'Expert in technical sales...',
  socialLinks: { linkedin: 'https://linkedin.com/in/toddjanzen' },
  verificationStatus: 'verified'
});

// Create expert content
const content = await expertContentService.createExpertContent({
  title: 'Technical Sales Guide',
  description: 'Comprehensive guide to technical sales',
  contentType: 'article',
  url: 'https://example.com/guide',
  author: 'Todd Janzen',
  smeId: sme.id,
  topics: ['sales engineering', 'technical sales'],
  salesRelevance: 'high',
  skillLevel: 'intermediate',
  // ... other properties
});
```

### Getting Recommendations

```typescript
const recommendations = await expertContentService.getContentRecommendations({
  userId: 'ae_123',
  context: {
    userId: 'ae_123',
    currentChallenge: 'Handling Workday integration objections',
    skillLevel: 'intermediate',
    recentTopics: ['workday', 'integrations'],
    dealContext: {
      stage: 'demo',
      competitors: ['direct integration'],
      industry: 'hr tech'
    }
  },
  personality: 'jonny_sales',
  maxResults: 5
});
```

### Tracking Engagement

```typescript
await expertContentService.trackContentEngagement({
  userId: 'ae_123',
  contentId: 'content_id',
  engagementType: 'view',
  engagementData: {
    timeSpent: 600,
    rating: 5,
    feedback: 'helpful'
  },
  context: {
    source: 'recommendation',
    personality: 'jonny_sales'
  }
});
```

## Content Types

- **Podcasts**: Audio content with duration tracking
- **Articles**: Written content with reading time estimates
- **Videos**: Visual content with duration tracking
- **Books**: Long-form content with chapter references
- **Whitepapers**: Research-based content
- **Case Studies**: Real-world examples and applications
- **Research Reports**: Industry analysis and data

## Expert Profiles

### Todd Janzen - Sales Engineering Expert
- Specializes in technical sales, solution architecture, customer success
- Content focuses on bridging technical complexity with business value
- Known for practical, hands-on approach to sales engineering

### Seth Godin - Marketing Guru & Author
- Expertise in marketing, leadership, change management, customer psychology
- Content emphasizes customer-centric thinking and authentic storytelling
- Focus on serving customers rather than selling to them

### Additional Experts
- Jill Konrath (Sales Acceleration)
- Matthew Dixon (Challenger Sale)
- Keenan (Sales Leadership & Culture)

## Personality Commentary Examples

### Standard Agent
> "This article from Todd Janzen provides structured insights on technical sales methodology. The key takeaways align well with current sales best practices and offer practical frameworks you can apply immediately."

### Jonny Sales
> "Look, Todd knows his stuff when it comes to sales engineering. This isn't theoretical BS - it's real-world wisdom from someone who's been in the trenches. Better to be a smart ass than a dumb ass - dive into this content and actually apply what you learn."

## Integration with Other Systems

The Expert Content Curation System integrates with:
- **Personality System**: Delivers content with appropriate personality commentary
- **Gamification System**: Tracks learning progress and content consumption
- **Sales Intelligence**: Provides context-aware recommendations based on deal data
- **Glossary System**: Links expert content to relevant terminology

## Requirements Fulfilled

This implementation addresses the following requirements:

- **9.1**: SME profile management and content verification system
- **9.2**: Content recommendation engine for industry experts
- **9.3**: Engagement tracking and content effectiveness measurement  
- **9.4**: Personality-filtered content delivery with contextual commentary

## Testing

The system includes comprehensive tests covering:
- SME profile management
- Content creation and verification
- Recommendation engine accuracy
- Engagement tracking
- Effectiveness measurement
- Integration workflows

Run tests with:
```bash
npm test src/lib/expert-content/__tests__/
```

## Future Enhancements

- AI-powered content summarization
- Automatic content discovery from expert sources
- Integration with learning management systems
- Advanced analytics and ROI measurement
- Community-driven content rating and reviews