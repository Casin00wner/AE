/**
 * Integration tests for the complete personality system
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentPersonalityService } from '../service';
import { StandardAgentPersonality } from '../standard';
import { JonnySalesPersonality } from '../jonny-sales';
import { SalesContext, PersonalitySettings } from '../types';

describe('Personality System Integration', () => {
  let service: AgentPersonalityService;
  let standardPersonality: StandardAgentPersonality;
  let jonnyPersonality: JonnySalesPersonality;
  const testUserId = 'integration-test-user';

  beforeEach(() => {
    service = new AgentPersonalityService();
    standardPersonality = new StandardAgentPersonality();
    jonnyPersonality = new JonnySalesPersonality();
  });

  describe('End-to-End Personality Workflows', () => {
    it('should handle complete sales conversation with Standard Agent', () => {
      // User starts with greeting
      const greeting = service.getGreeting(testUserId);
      expect(greeting).toMatch(/Hello|Good|Welcome|Hi/);

      // User asks glossary question
      const glossaryContext: SalesContext = {
        questionType: 'glossary',
        customerIndustry: 'fintech'
      };
      
      const glossaryResponse = service.getPersonalityResponse(
        testUserId,
        'What is a unified API?',
        glossaryContext
      );
      
      expect(glossaryResponse.tone).toBe('professional');
      expect(glossaryResponse.content).toContain('comprehensive explanation');
      expect(glossaryResponse.content).toContain('fintech');

      // User encounters objection
      const objectionResponse = service.handleObjection(
        testUserId,
        'This seems too complex for our team',
        { questionType: 'objection', dealStage: 'evaluation' }
      );
      
      expect(objectionResponse.content).toContain('structured approach');
      expect(objectionResponse.suggestions).toBeDefined();
      expect(objectionResponse.suggestions!.length).toBeGreaterThan(0);

      // User gets encouragement
      const encouragement = service.getEncouragement(testUserId);
      expect(encouragement).toMatch(/progress|excellent|great/i);
    });

    it('should handle complete sales conversation with Jonny Sales', () => {
      // Switch to Jonny
      service.switchPersonality(testUserId, 'jonny_sales');

      // User starts with greeting
      const greeting = service.getGreeting(testUserId);
      expect(greeting).toMatch(/Look|Hey|What's up|Alright/);

      // User asks competitive question
      const competitiveContext: SalesContext = {
        questionType: 'competitive',
        competitorMentioned: 'Zapier'
      };
      
      const competitiveResponse = service.getPersonalityResponse(
        testUserId,
        'How do we compete against Zapier?',
        competitiveContext
      );
      
      expect(competitiveResponse.tone).toBe('conversational');
      expect(competitiveResponse.content).toContain('everyone\'s building AI agents');
      expect(competitiveResponse.content).toContain('StackOne');

      // User encounters objection
      const objectionResponse = service.handleObjection(
        testUserId,
        'Your price is too high',
        { questionType: 'objection', dealStage: 'negotiation' }
      );
      
      expect(objectionResponse.content).toContain('thousand times');
      expect(objectionResponse.content).toContain('SW SW SW');

      // User gets encouragement
      const encouragement = service.getEncouragement(testUserId);
      expect(encouragement).toMatch(/ahead of 99%|everyone starts|thinking like/);
    });
  });

  describe('Personality Consistency Validation', () => {
    it('should maintain Standard Agent voice across all interactions', () => {
      const contexts: SalesContext[] = [
        { questionType: 'glossary' },
        { questionType: 'competitive', competitorMentioned: 'MuleSoft' },
        { questionType: 'technical' },
        { questionType: 'objection' },
        { questionType: 'general' }
      ];

      contexts.forEach(context => {
        const response = service.getPersonalityResponse(
          testUserId,
          'Test question',
          context
        );

        // Should always be professional
        expect(response.tone).toBe('professional');
        
        // Should not use Jonny's language patterns
        expect(response.content).not.toMatch(/Look,|Here's the thing|SW SW SW|Better to be a smart ass/);
        
        // Should use professional language
        expect(response.content).toMatch(/recommend|suggest|provide|consider|analysis/i);
      });
    });

    it('should maintain Jonny Sales voice across all interactions', () => {
      service.switchPersonality(testUserId, 'jonny_sales');

      const contexts: SalesContext[] = [
        { questionType: 'glossary' },
        { questionType: 'competitive', competitorMentioned: 'Workato' },
        { questionType: 'technical' },
        { questionType: 'objection' },
        { questionType: 'general' }
      ];

      contexts.forEach(context => {
        const response = service.getPersonalityResponse(
          testUserId,
          'Test question',
          context
        );

        // Should always be conversational
        expect(response.tone).toBe('conversational');
        
        // Should not use overly formal language
        expect(response.content).not.toMatch(/I recommend|Please consider|Best practices suggest/);
        
        // Should use Jonny's characteristic language
        expect(response.content).toMatch(/Look|Here's|what actually|real world|actually works/i);
      });
    });
  });

  describe('Context-Aware Response Generation', () => {
    it('should adapt responses based on sales context', () => {
      const baseQuestion = 'Tell me about integration complexity';

      // Different contexts should produce different responses
      const discoveryContext: SalesContext = {
        questionType: 'technical',
        dealStage: 'discovery',
        customerSize: 'enterprise'
      };

      const closingContext: SalesContext = {
        questionType: 'technical',
        dealStage: 'closing',
        urgency: 'high'
      };

      const discoveryResponse = service.getPersonalityResponse(
        testUserId,
        baseQuestion,
        discoveryContext
      );

      const closingResponse = service.getPersonalityResponse(
        testUserId,
        baseQuestion,
        closingContext
      );

      // Responses should be different based on context
      expect(discoveryResponse.content).not.toBe(closingResponse.content);
      
      // Closing context should indicate urgency
      expect(closingResponse.content).toMatch(/time-sensitive|closing opportunity/i);
    });

    it('should handle competitive context appropriately', () => {
      const competitors = ['Zapier', 'MuleSoft', 'Workato'];

      competitors.forEach(competitor => {
        const context: SalesContext = {
          questionType: 'competitive',
          competitorMentioned: competitor
        };

        const response = service.getPersonalityResponse(
          testUserId,
          'How do we position against this competitor?',
          context
        );

        expect(response.content).toContain(competitor);
      });
    });
  });

  describe('Personality Settings and Customization', () => {
    it('should respect personality settings', () => {
      const settings: PersonalitySettings = {
        contextualDepth: 'brief',
        professionalismLevel: 10
      };

      const response = service.getPersonalityResponse(
        testUserId,
        'Test question',
        { questionType: 'general' },
        settings
      );

      expect(response).toBeDefined();
      expect(response.content).toBeTruthy();
    });

    it('should validate settings properly', () => {
      const validSettings: PersonalitySettings = {
        irreverenceLevel: 5,
        professionalismLevel: 8,
        useMantraFrequency: 3
      };

      const invalidSettings: PersonalitySettings = {
        irreverenceLevel: 15,
        professionalismLevel: -5,
        useMantraFrequency: 0
      };

      expect(service.customizePersonality(testUserId, validSettings)).toBe(true);
      expect(service.customizePersonality(testUserId, invalidSettings)).toBe(false);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty or invalid inputs gracefully', () => {
      const response = service.getPersonalityResponse(
        testUserId,
        '',
        { questionType: 'general' }
      );

      expect(response).toBeDefined();
      expect(response.content).toBeTruthy();
      expect(response.confidence).toBeGreaterThan(0);
    });

    it('should handle missing context gracefully', () => {
      const response = service.getPersonalityResponse(
        testUserId,
        'Test question',
        {} as SalesContext
      );

      expect(response).toBeDefined();
      expect(response.content).toBeTruthy();
    });

    it('should provide fallback responses for unknown personalities', () => {
      // Manually corrupt the personality mapping
      (service as any).userPersonalities.set(testUserId, 'unknown');

      const greeting = service.getGreeting(testUserId);
      const encouragement = service.getEncouragement(testUserId);

      expect(greeting).toBe("Hello! How can I help you today?");
      expect(encouragement).toBe("Keep up the great work!");
    });
  });

  describe('Multi-User Support', () => {
    it('should handle multiple users with different personalities', () => {
      const user1 = 'user1';
      const user2 = 'user2';
      const user3 = 'user3';

      // Set different personalities
      service.switchPersonality(user1, 'standard');
      service.switchPersonality(user2, 'jonny_sales');
      // user3 stays default (standard)

      // Verify personalities are set correctly
      expect(service.getUserPersonality(user1)).toBe('standard');
      expect(service.getUserPersonality(user2)).toBe('jonny_sales');
      expect(service.getUserPersonality(user3)).toBe('standard');

      // Verify responses are personality-specific
      const context: SalesContext = { questionType: 'general' };

      const user1Response = service.getPersonalityResponse(user1, 'Test', context);
      const user2Response = service.getPersonalityResponse(user2, 'Test', context);
      const user3Response = service.getPersonalityResponse(user3, 'Test', context);

      expect(user1Response.tone).toBe('professional');
      expect(user2Response.tone).toBe('conversational');
      expect(user3Response.tone).toBe('professional');

      // User1 and User3 should have similar responses (both standard)
      expect(user1Response.tone).toBe(user3Response.tone);
      expect(user2Response.tone).not.toBe(user1Response.tone);
    });
  });
});