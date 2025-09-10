# "Chop It Up" Interactive Learning Sessions

10-minute rapid-fire conversational learning sessions with three unique personality coaches designed to help Account Executives practice objection handling and reinforce knowledge in an engaging, personalized format.

## Overview

The "Chop It Up" feature provides AEs with interactive learning sessions that combine trivia with objection handling practice. Each session is limited to 10 minutes to maintain focus and energy, with adaptive questioning that adjusts to the AE's knowledge level and performance.

## Three Unique Personality Coaches

### 🤗 Aunt Martha - The Nurturing Mentor
- **Personality**: Motherly, patient, and encouraging
- **Teaching Style**: Gentle guidance with warm encouragement
- **Best For**: New AEs, confidence building, complex technical topics
- **Voice Examples**: 
  - "Oh honey, you're doing so well!"
  - "Don't worry sweetie, everyone struggles with Workday objections at first"

### 🏒 Coach Thunder - The Intense Motivator  
- **Personality**: Over-the-top, high-energy motivation with tough love
- **Teaching Style**: Pushes AEs to perform under pressure, builds resilience
- **Best For**: Competitive AEs, objection handling under pressure, breaking plateaus
- **Voice Examples**:
  - "Come on! You got this! What's the answer?!"
  - "BOOM! That's how it's done!"

### ☮️ TennJed - The Enlightened Guide
- **Personality**: Zen hippie philosopher with Grateful Dead wisdom
- **Teaching Style**: Philosophical approach with creative thinking and stress reduction
- **Best For**: Creative AEs, alternative perspectives, stress relief
- **Voice Examples**:
  - "Far out, man! You're really flowing with this!"
  - "That objection is just resistance, dude. Flow around it like water around a rock"

## Features

### Session Management
- **10-minute time limit** with countdown timer
- **Adaptive difficulty** based on performance
- **Topic focus** options (competitive intelligence, technical objections, etc.)
- **Real-time feedback** with personality-specific encouragement

### Question Types
- **Rapid Fire**: Quick knowledge checks
- **Objection Handling**: Practice responses to common objections
- **Scenario**: Real-world sales situations
- **Competitive**: Knowledge about competitors and positioning
- **Technical**: Deep-dive into product and integration knowledge

### StackOne-Specific Content
- Workday integration complexity and authentication challenges
- Unified API advantages over point-to-point integrations
- Competitive positioning against Zapier, MuleSoft, and direct integrations
- AI agent enablement and context-aware capabilities

## Usage

### Starting a Session
```typescript
import { chopItUpService } from '@/lib/chop-it-up';

// Start a session with Aunt Martha focusing on competitive intelligence
const session = await chopItUpService.startChopItUpSession(
  userId, 
  'aunt_martha', 
  'competitive_intelligence'
);
```

### Getting Questions and Submitting Answers
```typescript
// Get the next question
const question = await chopItUpService.getNextQuestion(session.id);

// Submit an answer
const feedback = await chopItUpService.submitAnswer(
  session.id, 
  question.id, 
  userAnswer
);

// Check if answer was correct
if (feedback.isCorrect) {
  console.log(`Correct! +${feedback.score} points`);
  console.log(feedback.personalityResponse); // Personality-specific celebration
}
```

### Ending a Session
```typescript
// End the session and get summary
const summary = await chopItUpService.endSession(session.id);

console.log(`Session complete! Score: ${summary.score}`);
console.log(`Topics covered: ${summary.topicsCovered.join(', ')}`);
console.log(`Coach's message: ${summary.personalityClosingMessage}`);
```

## Components

### React Components
- **`PersonalitySelector`**: Choose your coach
- **`SessionInterface`**: Main session interaction
- **`SessionSummary`**: Post-session results and recommendations
- **`ChopItUpDashboard`**: Complete dashboard experience

### Usage in React
```tsx
import { ChopItUpDashboard } from '@/components/chop-it-up';

export default function ChopItUpPage() {
  return <ChopItUpDashboard />;
}
```

## API Reference

### ChopItUpService Methods

#### `startChopItUpSession(userId, personality, topic?, config?)`
Starts a new learning session with the specified personality coach.

#### `getNextQuestion(sessionId, previousAnswer?)`
Retrieves the next question in the session.

#### `submitAnswer(sessionId, questionId, answer)`
Submits an answer and receives personality-specific feedback.

#### `endSession(sessionId)`
Ends the session and generates a comprehensive summary.

#### `getPersonalityRecommendation(userId, context)`
Suggests the best personality coach based on learning context.

#### `getSessionHistory(userId)`
Retrieves the user's session history.

## Personality Recommendation Logic

The system recommends personalities based on:
- **Confidence Level**: Low confidence → Aunt Martha
- **Stress Level**: High stress → Aunt Martha  
- **Learning Style**: Kinesthetic + High confidence → Coach Thunder
- **Recent Challenges**: Creative thinking → TennJed
- **Default**: Coach Thunder for motivation

## Testing

The feature includes comprehensive tests:
- **Service Tests**: Core functionality and session management
- **Personality Tests**: Voice patterns and characteristics
- **Question Tests**: Content quality and structure
- **Integration Tests**: Complete workflow validation

Run tests with:
```bash
npm test src/lib/chop-it-up
```

## Demo

Access the demo at `/demo/chop-it-up` to try out all three personality coaches and experience the full learning session workflow.

## Requirements Fulfilled

This implementation satisfies Requirement 13 - "Chop It Up" Interactive Learning Sessions:

✅ **13.1**: Three distinct personality coaches (Aunt Martha, Coach Thunder, TennJed)  
✅ **13.2**: 10-minute rapid-fire conversational learning sessions  
✅ **13.3**: Consistent character voice and teaching style  
✅ **13.4**: Personality-specific feedback and encouragement  
✅ **13.5**: Progress tracking and coach recommendations  
✅ **13.6**: Topic-focused sessions for specific practice areas