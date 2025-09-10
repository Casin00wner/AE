/**
 * Comprehensive Personality Tests
 * Tests all personality responses and agent logic thoroughly
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentPersonalityService } from '../service';
import { StandardPersonality } from '../standard';
import { JonnySalesPersonality } from '../jonny-sales';
import { SalesContext, PersonalitySettings } from '../types';

describe('Comprehensive Personality Testing', () => {
  let service: AgentPersonalityService;
  let standardPersonality: StandardPersonality;
  let jonnyPersonality: JonnySalesPersonality;

  beforeEach(() => {
    service = new AgentPersonalityService();
    standardPersonality = new StandardPersonality();
    jonnyPersonality = new JonnySalesPersonality();
  });

  describe('Personality Response Consistency', () => {
    const testScenarios = [
      {
        context: { questionType: 'glossary' as const, dealStage: 'discovery' as const },
        content: 'What is a unified API?',
        expectedStandardTone: 'professional',
        expectedJonnyTone: 'conversational'
      },
      {
        context: { questionType: 'competitive' as const, competitorMentioned: 'MuleSoft' },
        content: 'How do we compete against MuleSoft?',
        expectedStandardTone: 'professional',
        expectedJonnyTone: 'conversational'
      },
      {
        context: { questionType: 'objection' as const, dealStage: 'negotiation' as const },
        content: 'This is too expensive',
        expectedStandardTone: 'professional',
        expectedJonnyTone: 'conversational'
      },
      {
        context: { questionType: 'technical' as const, dealStage: 'demo' as const },
        content: 'How does Workday authentication work?',
        expectedStandardTone: 'professional',
        expectedJonnyTone: 'conversational'
      }
    ];

    testScenarios.forEach(scenario => {
      it(`should maintain consistent tone for ${scenario.context.questionType} questions`, () => {
        const standardResponse = standardPersonality.generateResponse(scenario.content, scenario.context);
        const jonnyResponse = jonnyPersonality.generateResponse(scenario.content, scenario.context);

        expect(standardResponse.tone).toBe(scenario.expectedStandardTone);
        expect(jonnyResponse.tone).toBe(scenario.expectedJonnyTone);
        
        // Both should include the original content
        expect(standardResponse.content).toContain(scenario.content);
        expect(jonnyResponse.content).toContain(scenario.content);
        
        // Confidence should be reasonable
        expect(standardResponse.confidence).toBeGreaterThan(0);
        expect(standardResponse.confidence).toBeLessThanOrEqual(100);
        expect(jonnyResponse.confidence).toBeGreaterThan(0);
        expect(jonnyResponse.confidence).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Personality-Specific Language Patterns', () => {
    it('should use distinct vocabulary patterns', () => {
      const context: SalesContext = { questionType: 'general' };
      const content = 'How should I handle this sales situation?';

      const standardResponse = standardPersonality.generateResponse(content, context);
      const jonnyResponse = jonnyPersonality.generateResponse(content, context);

      // Standard should use professional language
      expect(standardResponse.content).toMatch(/recommend|suggest|consider|best practice|approach/i);
      
      // Jonny should use conversational language
      expect(jonnyResponse.content).toMatch(/look|here's the thing|what actually works|real world|kid/i);
    });

    it('should maintain personality voice in greetings', () => {
      const standardGreeting = standardPersonality.getGreeting();
      const jonnyGreeting = jonnyPersonality.getGreeting();

      // Standard should be professional
      expect(standardGreeting).toMatch(/Hello|Good|Welcome|Hi/);
      
      // Jonny should be casual
      expect(jonnyGreeting).toMatch(/Look|Hey|What's up|Alright/);
    });

    it('should maintain personality voice in encouragement', () => {
      const standardEncouragement = standardPersonality.getEncouragement();
      const jonnyEncouragement = jonnyPersonality.getEncouragement();

      // Standard should be supportive but professional
      expect(standardEncouragement).toMatch(/progress|excellent|great|well done/i);
      
      // Jonny should be encouraging but direct
      expect(jonnyEncouragement).toMatch(/ahead of 99%|everyone starts|thinking like|know more than/i);
    });
  });

  describe('Context-Aware Response Generation', () => {
    it('should adapt responses based on deal stage', () => {
      const content = 'Tell me about competitive positioning';
      
      const discoveryContext: SalesContext = { 
        questionType: 'competitive', 
        dealStage: 'discovery' 
      };
      const closingContext: SalesContext = { 
        questionType: 'competitive', 
        dealStage: 'closing' 
      };

      const discoveryResponse = jonnyPersonality.generateResponse(content, discoveryContext);
      const closingResponse = jonnyPersonality.generateResponse(content, closingContext);

      // Responses should be contextually different
      expect(discoveryResponse.content).not.toBe(closingResponse.content);
      
      // Closing context should have more urgency/confidence
      expect(closingResponse.confidence).toBeGreaterThanOrEqual(discoveryResponse.confidence);
    });

    it('should provide competitor-specific responses', () => {
      const competitors = ['MuleSoft', 'Zapier', 'Workato'];
      
      competitors.forEach(competitor => {
        const context: SalesContext = {
          questionType: 'competitive',
          competitorMentioned: competitor
        };
        
        const response = jonnyPersonality.generateResponse('Competitive analysis', context);
        
        // Should mention the specific competitor
        expect(response.content.toLowerCase()).toContain(competitor.toLowerCase());
      });
    });

    it('should handle industry-specific contexts', () => {
      const industries = ['fintech', 'healthcare', 'enterprise'];
      
      industries.forEach(industry => {
        const context: SalesContext = {
          questionType: 'general',
          industry
        };
        
        const response = standardPersonality.generateResponse('Industry guidance', context);
        
        // Should provide relevant guidance (this is a basic check)
        expect(response.content).toBeTruthy();
        expect(response.content.length).toBeGreaterThan(50);
      });
    });
  });

  describe('Objection Handling Patterns', () => {
    const commonObjections = [
      'Too expensive',
      'We already have a solution',
      'Not the right time',
      'Need to think about it',
      'Too complex to implement',
      'Security concerns'
    ];

    commonObjections.forEach(objection => {
      it(`should handle "${objection}" objection effectively`, () => {
        const context: SalesContext = {
          questionType: 'objection',
          dealStage: 'negotiation'
        };

        const standardResponse = standardPersonality.handleObjection(objection, context);
        const jonnyResponse = jonnyPersonality.handleObjection(objection, context);

        // Both should provide structured responses
        expect(standardResponse.content).toBeTruthy();
        expect(jonnyResponse.content).toBeTruthy();
        
        // Should include suggestions
        expect(standardResponse.suggestions).toBeDefined();
        expect(jonnyResponse.suggestions).toBeDefined();
        expect(standardResponse.suggestions.length).toBeGreaterThan(0);
        expect(jonnyResponse.suggestions.length).toBeGreaterThan(0);
        
        // Confidence should be high for objection handling
        expect(standardResponse.confidence).toBeGreaterThan(70);
        expect(jonnyResponse.confidence).toBeGreaterThan(70);
      });
    });
  });

  describe('Mantra Integration (Jonny Sales)', () => {
    const mantras = [
      'Better to be a smart ass than a dumb ass',
      'SW SW SW - Some will, some won\'t, so what!',
      'unexamined life is not worth living'
    ];

    it('should include mantras contextually', () => {
      const responses: string[] = [];
      
      // Generate multiple responses to test mantra inclusion
      for (let i = 0; i < 20; i++) {
        const response = jonnyPersonality.generateResponse('Test content', {
          questionType: 'general'
        });
        responses.push(response.content);
      }
      
      // At least some responses should contain mantras
      const hasMantra = responses.some(content => 
        mantras.some(mantra => content.includes(mantra))
      );
      
      expect(hasMantra).toBe(true);
    });

    it('should use appropriate mantras for context', () => {
      // Learning context should favor "smart ass" mantra
      const learningResponse = jonnyPersonality.generateResponse('I have a question', {
        questionType: 'glossary'
      });
      
      // Objection context should favor "SW SW SW" mantra
      const objectionResponse = jonnyPersonality.handleObjection('Not interested', {
        questionType: 'objection'
      });
      
      // Check if appropriate mantras appear (not guaranteed every time, but should be possible)
      const learningHasSmartAss = learningResponse.content.includes('Better to be a smart ass');
      const objectionHasSWSW = objectionResponse.content.includes('SW SW SW');
      
      // At least one should be true in a reasonable test
      expect(learningHasSmartAss || objectionHasSWSW).toBe(true);
    });
  });

  describe('Service Integration', () => {
    it('should maintain user personality preferences', () => {
      const userId = 'test-user-123';
      
      // Default should be standard
      expect(service.getUserPersonality(userId)).toBe('standard');
      
      // Switch to Jonny
      service.switchPersonality(userId, 'jonny_sales');
      expect(service.getUserPersonality(userId)).toBe('jonny_sales');
      
      // Should persist across multiple calls
      const response1 = service.getPersonalityResponse(userId, 'Test 1', { questionType: 'general' });
      const response2 = service.getPersonalityResponse(userId, 'Test 2', { questionType: 'general' });
      
      expect(response1.tone).toBe('conversational');
      expect(response2.tone).toBe('conversational');
    });

    it('should handle personality customization', () => {
      const userId = 'test-user-456';
      const settings: PersonalitySettings = {
        irreverenceLevel: 7,
        professionalismLevel: 5,
        useMantraFrequency: 2,
        contextualDepth: 'detailed'
      };
      
      const success = service.customizePersonality(userId, settings);
      expect(success).toBe(true);
      
      // Should apply settings to responses
      const response = service.getPersonalityResponse(userId, 'Test', { questionType: 'general' });
      expect(response).toBeDefined();
    });

    it('should provide personality comparison data', () => {
      const comparison = service.getPersonalityComparison();
      
      expect(comparison).toHaveLength(2);
      
      const standard = comparison.find(p => p.type === 'standard');
      const jonny = comparison.find(p => p.type === 'jonny_sales');
      
      expect(standard).toBeDefined();
      expect(jonny).toBeDefined();
      
      // Should have different characteristics
      expect(standard!.characteristics).not.toEqual(jonny!.characteristics);
      expect(standard!.bestFor).not.toEqual(jonny!.bestFor);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty content gracefully', () => {
      const response = standardPersonality.generateResponse('', { questionType: 'general' });
      
      expect(response.content).toBeTruthy();
      expect(response.content.length).toBeGreaterThan(0);
    });

    it('should handle invalid contexts gracefully', () => {
      const invalidContext = {} as SalesContext;
      
      const response = jonnyPersonality.generateResponse('Test', invalidContext);
      
      expect(response).toBeDefined();
      expect(response.content).toBeTruthy();
    });

    it('should handle very long content', () => {
      const longContent = 'A'.repeat(10000);
      
      const response = standardPersonality.generateResponse(longContent, { questionType: 'general' });
      
      expect(response).toBeDefined();
      expect(response.content).toBeTruthy();
    });

    it('should handle special characters and formatting', () => {
      const specialContent = 'Test with "quotes" and <tags> and & symbols';
      
      const response = jonnyPersonality.generateResponse(specialContent, { questionType: 'general' });
      
      expect(response.content).toContain(specialContent);
    });
  });

  describe('Performance and Consistency', () => {
    it('should generate responses within reasonable time', () => {
      const start = Date.now();
      
      for (let i = 0; i < 10; i++) {
        standardPersonality.generateResponse('Performance test', { questionType: 'general' });
      }
      
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(1000); // Should complete in under 1 second
    });

    it('should provide consistent responses for identical inputs', () => {
      const content = 'Consistent test content';
      const context: SalesContext = { questionType: 'general', dealStage: 'discovery' };
      
      const response1 = standardPersonality.generateResponse(content, context);
      const response2 = standardPersonality.generateResponse(content, context);
      
      // Core structure should be consistent
      expect(response1.tone).toBe(response2.tone);
      expect(response1.content).toContain(content);
      expect(response2.content).toContain(content);
    });
  });
});