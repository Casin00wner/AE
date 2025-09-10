/**
 * Tests for Standard Agent personality
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { StandardAgentPersonality } from '../standard';
import { SalesContext } from '../types';

describe('StandardAgentPersonality', () => {
  let personality: StandardAgentPersonality;

  beforeEach(() => {
    personality = new StandardAgentPersonality();
  });

  describe('Basic Properties', () => {
    it('should have correct type and name', () => {
      expect(personality.type).toBe('standard');
      expect(personality.name).toBe('Standard Agent');
      expect(personality.description).toContain('Professional');
      expect(personality.characteristics).toContain('Professional tone');
    });
  });

  describe('Response Generation', () => {
    it('should generate professional responses', () => {
      const context: SalesContext = {
        questionType: 'general',
        dealStage: 'discovery'
      };

      const response = personality.generateResponse('Test content', context);

      expect(response.content).toContain('Test content');
      expect(response.tone).toBe('professional');
      expect(response.confidence).toBeGreaterThan(0);
      expect(response.confidence).toBeLessThanOrEqual(100);
    });

    it('should handle glossary questions appropriately', () => {
      const context: SalesContext = {
        questionType: 'glossary',
        customerIndustry: 'fintech'
      };

      const response = personality.generateResponse('API definition', context);

      expect(response.content).toContain('comprehensive explanation');
      expect(response.content).toContain('fintech');
      expect(response.tone).toBe('professional');
    });

    it('should handle competitive questions with structure', () => {
      const context: SalesContext = {
        questionType: 'competitive',
        competitorMentioned: 'Zapier'
      };

      const response = personality.generateResponse('Competitive analysis', context);

      expect(response.content).toContain('market analysis');
      expect(response.content).toContain('Zapier');
      expect(response.suggestions).toBeDefined();
    });

    it('should provide contextual suggestions', () => {
      const context: SalesContext = {
        questionType: 'technical',
        dealStage: 'discovery'
      };

      const response = personality.generateResponse('Technical question', context);

      expect(response.suggestions).toContain('Consider scheduling a technical deep-dive');
    });
  });

  describe('Greetings and Encouragement', () => {
    it('should provide professional greetings', () => {
      const greeting = personality.getGreeting();
      
      expect(greeting).toMatch(/Hello|Good|Welcome|Hi/);
      expect(greeting).toContain('help');
    });

    it('should provide contextual encouragement', () => {
      const context: SalesContext = {
        dealStage: 'closing'
      };

      const encouragement = personality.getEncouragement(context);
      
      expect(encouragement).toContain('final stretch');
    });
  });

  describe('Objection Handling', () => {
    it('should handle objections professionally', () => {
      const context: SalesContext = {
        questionType: 'objection',
        dealStage: 'negotiation'
      };

      const response = personality.handleObjection('Too expensive', context);

      expect(response.content).toContain('structured approach');
      expect(response.content).toContain('Too expensive');
      expect(response.confidence).toBeGreaterThan(80);
      expect(response.suggestions).toBeDefined();
      expect(response.suggestions!.length).toBeGreaterThan(0);
    });
  });

  describe('Voice Consistency', () => {
    it('should maintain professional tone across different contexts', () => {
      const contexts: SalesContext[] = [
        { questionType: 'glossary' },
        { questionType: 'competitive' },
        { questionType: 'technical' },
        { questionType: 'objection' }
      ];

      contexts.forEach(context => {
        const response = personality.generateResponse('Test content', context);
        expect(response.tone).toBe('professional');
        expect(response.content).not.toMatch(/Look,|Here's the thing|SW SW SW/);
      });
    });

    it('should use structured language patterns', () => {
      const response = personality.generateResponse('Test', { questionType: 'general' });
      
      // Should use structured, professional language
      expect(response.content).toMatch(/recommend|suggest|provide|consider/i);
    });
  });
});