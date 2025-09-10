/**
 * Tests for Jonny Sales personality
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { JonnySalesPersonality } from '../jonny-sales';
import { SalesContext } from '../types';

describe('JonnySalesPersonality', () => {
  let personality: JonnySalesPersonality;

  beforeEach(() => {
    personality = new JonnySalesPersonality();
  });

  describe('Basic Properties', () => {
    it('should have correct type and name', () => {
      expect(personality.type).toBe('jonny_sales');
      expect(personality.name).toBe('Jonny Sales');
      expect(personality.description).toContain('old sales dog');
      expect(personality.characteristics).toContain('Direct and conversational');
    });
  });

  describe('Response Generation', () => {
    it('should generate conversational responses', () => {
      const context: SalesContext = {
        questionType: 'general',
        dealStage: 'discovery'
      };

      const response = personality.generateResponse('Test content', context);

      expect(response.content).toContain('Test content');
      expect(response.tone).toBe('conversational');
      expect(response.confidence).toBeGreaterThan(0);
      expect(response.confidence).toBeLessThanOrEqual(100);
    });

    it('should use Jonny-specific language patterns', () => {
      const response = personality.generateResponse('Test', { questionType: 'general' });
      
      // Should use Jonny's characteristic language
      expect(response.content).toMatch(/Look,|Here's the thing|what actually works|real world/i);
    });

    it('should handle competitive questions with street-smart advice', () => {
      const context: SalesContext = {
        questionType: 'competitive',
        competitorMentioned: 'MuleSoft'
      };

      const response = personality.generateResponse('Competitive analysis', context);

      expect(response.content).toContain('everyone\'s building AI agents');
      expect(response.content).toContain('context');
      expect(response.content).toContain('StackOne');
    });

    it('should include mantras periodically', () => {
      // Generate multiple responses to test mantra inclusion
      const responses = [];
      for (let i = 0; i < 10; i++) {
        const response = personality.generateResponse('Test', { questionType: 'general' });
        responses.push(response.content);
      }

      // At least one response should contain a mantra
      const hasMantra = responses.some(content => 
        content.includes('Better to be a smart ass') ||
        content.includes('SW SW SW') ||
        content.includes('unexamined life')
      );
      
      expect(hasMantra).toBe(true);
    });
  });

  describe('Greetings and Encouragement', () => {
    it('should provide conversational greetings', () => {
      const greeting = personality.getGreeting();
      
      expect(greeting).toMatch(/Look|Hey|What's up|Alright/);
      expect(greeting).not.toMatch(/Hello|Good morning|Welcome/);
    });

    it('should provide encouraging but direct feedback', () => {
      const encouragement = personality.getEncouragement();
      
      expect(encouragement).toMatch(/ahead of 99%|everyone starts|thinking like|know more than/);
    });

    it('should provide contextual closing encouragement', () => {
      const context: SalesContext = {
        dealStage: 'closing'
      };

      const encouragement = personality.getEncouragement(context);
      
      expect(encouragement).toContain('magic happens');
    });
  });

  describe('Objection Handling', () => {
    it('should handle objections with street-smart wisdom', () => {
      const context: SalesContext = {
        questionType: 'objection',
        dealStage: 'negotiation'
      };

      const response = personality.handleObjection('Too expensive', context);

      expect(response.content).toContain('heard this one a thousand times');
      expect(response.content).toContain('SW SW SW');
      expect(response.confidence).toBeGreaterThan(80);
      expect(response.suggestions).toContain('Practice this in the mirror - seriously');
    });

    it('should provide specific objection strategies', () => {
      const priceObjection = personality.handleObjection('Too expensive', { questionType: 'objection' });
      const timeObjection = personality.handleObjection('No time right now', { questionType: 'objection' });
      
      expect(priceObjection.content).toContain('value, not money');
      expect(timeObjection.content).toContain('urgency');
    });
  });

  describe('Voice Consistency', () => {
    it('should maintain conversational tone across different contexts', () => {
      const contexts: SalesContext[] = [
        { questionType: 'glossary' },
        { questionType: 'competitive' },
        { questionType: 'technical' },
        { questionType: 'objection' }
      ];

      contexts.forEach(context => {
        const response = personality.generateResponse('Test content', context);
        expect(response.tone).toBe('conversational');
        // Should NOT use formal professional language
        expect(response.content).not.toMatch(/I recommend|Please consider|Best practices suggest/);
      });
    });

    it('should use Hunter S. Thompson-inspired directness', () => {
      const response = personality.generateResponse('Test', { questionType: 'competitive' });
      
      // Should cut through BS and be direct
      expect(response.content).toMatch(/what's really|actually|here's what matters|cuts through/i);
    });

    it('should include signature mantras contextually', () => {
      const objectionResponse = personality.generateResponse('Test', { 
        questionType: 'objection',
        dealStage: 'negotiation' 
      });
      
      const glossaryResponse = personality.generateResponse('Test', { 
        questionType: 'glossary' 
      });

      // Different contexts should potentially trigger different mantras
      expect(objectionResponse.content || glossaryResponse.content).toMatch(
        /Better to be a smart ass|SW SW SW|unexamined life/
      );
    });
  });

  describe('Personality-Specific Features', () => {
    it('should reference StackOne-specific context in competitive responses', () => {
      const context: SalesContext = {
        questionType: 'competitive'
      };

      const response = personality.generateResponse('Competitive question', context);

      expect(response.content).toContain('StackOne');
      expect(response.content).toContain('Workday');
      expect(response.content).toContain('unified API');
    });

    it('should provide practical, battle-tested advice', () => {
      const response = personality.generateResponse('How to handle objections', { 
        questionType: 'objection' 
      });

      expect(response.content).toMatch(/actually works|real world|thousands of deals|battle-tested/i);
    });
  });
});