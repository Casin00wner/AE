/**
 * Demo file to verify personality system functionality
 * This can be run to test the personality system manually
 */

import { AgentPersonalityService } from './service';
import { SalesContext } from './types';

// Create demo function
export function demoPersonalitySystem() {
  const service = new AgentPersonalityService();
  const userId = 'demo-user';

  console.log('=== Agent Personality System Demo ===\n');

  // Test personality options
  console.log('Available Personalities:');
  const options = service.getPersonalityOptions();
  options.forEach(p => {
    console.log(`- ${p.name}: ${p.description}`);
  });
  console.log('');

  // Test Standard Agent
  console.log('=== Standard Agent ===');
  console.log('Greeting:', service.getGreeting(userId));
  
  const standardContext: SalesContext = {
    questionType: 'glossary',
    customerIndustry: 'fintech'
  };
  
  const standardResponse = service.getPersonalityResponse(
    userId,
    'What is a unified API?',
    standardContext
  );
  
  console.log('Response:', standardResponse.content.substring(0, 200) + '...');
  console.log('Tone:', standardResponse.tone);
  console.log('Confidence:', standardResponse.confidence);
  console.log('');

  // Switch to Jonny Sales
  service.switchPersonality(userId, 'jonny_sales');
  
  console.log('=== Jonny Sales ===');
  console.log('Greeting:', service.getGreeting(userId));
  
  const jonnyContext: SalesContext = {
    questionType: 'competitive',
    competitorMentioned: 'Zapier'
  };
  
  const jonnyResponse = service.getPersonalityResponse(
    userId,
    'How do we compete against Zapier?',
    jonnyContext
  );
  
  console.log('Response:', jonnyResponse.content.substring(0, 200) + '...');
  console.log('Tone:', jonnyResponse.tone);
  console.log('Confidence:', jonnyResponse.confidence);
  console.log('');

  // Test objection handling
  console.log('=== Objection Handling ===');
  const objectionResponse = service.handleObjection(
    userId,
    'Your solution is too expensive',
    { questionType: 'objection', dealStage: 'negotiation' }
  );
  
  console.log('Objection Response:', objectionResponse.content.substring(0, 200) + '...');
  console.log('Suggestions:', objectionResponse.suggestions);
  console.log('');

  console.log('=== Demo Complete ===');
}

// Export for testing
export { AgentPersonalityService } from './service';