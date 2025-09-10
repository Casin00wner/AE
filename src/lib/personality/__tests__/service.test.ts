/**
 * Tests for Agent Personality Service
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AgentPersonalityService } from '../service';
import { SalesContext, PersonalitySettings } from '../types';

describe('AgentPersonalityService', () => {
  let service: AgentPersonalityService;
  const testUserId = 'test-user-123';

  beforeEach(() => {
    service = new AgentPersonalityService();
  });

  describe('Personality Management', () => {
    it('should initialize with default personality options', () => {
      const options = service.getPersonalityOptions();
      
      expect(options).toHaveLength(2);
      expect(options.map(p => p.type)).toContain('standard');
      expect(options.map(p => p.type)).toContain('jonny_sales');
    });

    it('should default to standard personality for new users', () => {
      const userPersonality = service.getUserPersonality(testUserId);
      expect(userPersonality).toBe('standard');
    });

    it('should allow switching personalities', () => {
      const success = service.switchPersonality(testUserId, 'jonny_sales');
      
      expect(success).toBe(true);
      expect(service.getUserPersonality(testUserId)).toBe('jonny_sales');
    });

    it('should reject invalid personality types', () => {
      const success = service.switchPersonality(testUserId, 'invalid' as any);
      
      expect(success).toBe(false);
      expect(service.getUserPersonality(testUserId)).toBe('standard');
    });
  });

  describe('Response Generation', () => {
    it('should generate responses using selected personality', () => {
      const context: SalesContext = {
        questionType: 'general'
      };

      // Test with standard personality
      const standardResponse = service.getPersonalityResponse(
        testUserId, 
        'Test content', 
        context
      );
      expect(standardResponse.tone).toBe('professional');

      // Switch to Jonny and test
      service.switchPersonality(testUserId, 'jonny_sales');
      const jonnyResponse = service.getPersonalityResponse(
        testUserId, 
        'Test content', 
        context
      );
      expect(jonnyResponse.tone).toBe('conversational');
    });

    it('should handle personality-specific settings', () => {
      const context: SalesContext = { questionType: 'general' };
      const settings: PersonalitySettings = {
        contextualDepth: 'brief'
      };

      const response = service.getPersonalityResponse(
        testUserId,
        'Test content',
        context,
        settings
      );

      expect(response).toBeDefined();
      expect(response.content).toContain('Test content');
    });

    it('should throw error for invalid personality', () => {
      // Manually set invalid personality
      service.switchPersonality(testUserId, 'standard');
      (service as any).userPersonalities.set(testUserId, 'invalid');

      expect(() => {
        service.getPersonalityResponse(testUserId, 'Test', { questionType: 'general' });
      }).toThrow('Personality invalid not found');
    });
  });

  describe('Greetings and Encouragement', () => {
    it('should provide personality-specific greetings', () => {
      // Standard greeting
      const standardGreeting = service.getGreeting(testUserId);
      expect(standardGreeting).toMatch(/Hello|Good|Welcome|Hi/);

      // Jonny greeting
      service.switchPersonality(testUserId, 'jonny_sales');
      const jonnyGreeting = service.getGreeting(testUserId);
      expect(jonnyGreeting).toMatch(/Look|Hey|What's up|Alright/);
    });

    it('should provide personality-specific encouragement', () => {
      // Standard encouragement
      const standardEncouragement = service.getEncouragement(testUserId);
      expect(standardEncouragement).toMatch(/progress|excellent|great/i);

      // Jonny encouragement
      service.switchPersonality(testUserId, 'jonny_sales');
      const jonnyEncouragement = service.getEncouragement(testUserId);
      expect(jonnyEncouragement).toMatch(/ahead of 99%|everyone starts|thinking like/);
    });

    it('should handle missing personality gracefully', () => {
      // Manually break the personality
      (service as any).userPersonalities.set(testUserId, 'invalid');

      const greeting = service.getGreeting(testUserId);
      const encouragement = service.getEncouragement(testUserId);

      expect(greeting).toBe("Hello! How can I help you today?");
      expect(encouragement).toBe("Keep up the great work!");
    });
  });

  describe('Objection Handling', () => {
    it('should handle objections with selected personality', () => {
      const context: SalesContext = {
        questionType: 'objection',
        dealStage: 'negotiation'
      };

      // Standard objection handling
      const standardResponse = service.handleObjection(testUserId, 'Too expensive', context);
      expect(standardResponse.content).toContain('structured approach');

      // Jonny objection handling
      service.switchPersonality(testUserId, 'jonny_sales');
      const jonnyResponse = service.handleObjection(testUserId, 'Too expensive', context);
      expect(jonnyResponse.content).toContain('thousand times');
    });
  });

  describe('Personality Customization', () => {
    it('should validate personality settings', () => {
      const validSettings: PersonalitySettings = {
        irreverenceLevel: 5,
        professionalismLevel: 8,
        useMantraFrequency: 3,
        contextualDepth: 'detailed'
      };

      const success = service.customizePersonality(testUserId, validSettings);
      expect(success).toBe(true);
    });

    it('should reject invalid settings', () => {
      const invalidSettings: PersonalitySettings = {
        irreverenceLevel: 15, // Invalid: > 10
        professionalismLevel: -1, // Invalid: < 1
        useMantraFrequency: 0 // Invalid: < 1
      };

      const success = service.customizePersonality(testUserId, invalidSettings);
      expect(success).toBe(false);
    });
  });

  describe('Personality Comparison', () => {
    it('should provide personality comparison data', () => {
      const comparison = service.getPersonalityComparison();
      
      expect(comparison).toHaveLength(2);
      
      const standard = comparison.find(p => p.type === 'standard');
      const jonny = comparison.find(p => p.type === 'jonny_sales');
      
      expect(standard).toBeDefined();
      expect(standard!.bestFor).toContain('New AEs learning the ropes');
      
      expect(jonny).toBeDefined();
      expect(jonny!.bestFor).toContain('Experienced AEs who want real talk');
    });
  });

  describe('Service Integration', () => {
    it('should maintain personality consistency across multiple calls', () => {
      service.switchPersonality(testUserId, 'jonny_sales');
      
      const greeting = service.getGreeting(testUserId);
      const response = service.getPersonalityResponse(testUserId, 'Test', { questionType: 'general' });
      const encouragement = service.getEncouragement(testUserId);
      
      // All should reflect Jonny's personality
      expect(greeting).toMatch(/Look|Hey|What's up|Alright/);
      expect(response.tone).toBe('conversational');
      expect(encouragement).toMatch(/ahead of 99%|everyone starts|thinking like/);
    });

    it('should handle multiple users independently', () => {
      const user1 = 'user1';
      const user2 = 'user2';
      
      service.switchPersonality(user1, 'standard');
      service.switchPersonality(user2, 'jonny_sales');
      
      expect(service.getUserPersonality(user1)).toBe('standard');
      expect(service.getUserPersonality(user2)).toBe('jonny_sales');
      
      const user1Response = service.getPersonalityResponse(user1, 'Test', { questionType: 'general' });
      const user2Response = service.getPersonalityResponse(user2, 'Test', { questionType: 'general' });
      
      expect(user1Response.tone).toBe('professional');
      expect(user2Response.tone).toBe('conversational');
    });
  });
});