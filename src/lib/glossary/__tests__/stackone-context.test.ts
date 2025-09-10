/**
 * Tests for StackOne-specific context-aware responses
 */

import { describe, it, expect } from 'vitest';
import { StackOneContextService } from '../stackone-context';
import { GlossaryTerm } from '../types';

describe('StackOneContextService', () => {
  const service = new StackOneContextService();

  const sampleTerm: GlossaryTerm = {
    id: '1',
    term: 'Unified API',
    definition: 'A single API that provides access to multiple underlying systems.',
    category: 'Integration',
    tags: ['api', 'integration'],
    salesContext: 'Key differentiator for StackOne',
    usageExamples: ['Access all HRIS systems through one API'],
    relatedTerms: ['API', 'Integration'],
    competitiveInfo: 'Major advantage over point-to-point solutions',
    createdBy: 'system',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  describe('generateContextualResponse', () => {
    it('should generate standard agent response', () => {
      const context = {
        customerSize: 'enterprise' as const,
        aiAgentUseCase: true
      };

      const response = service.generateContextualResponse(sampleTerm, context, 'standard');
      
      expect(response.content).toContain('unified API');
      expect(response.tone).toBe('professional');
      expect(response.confidence).toBeGreaterThan(80);
    });

    it('should generate Jonny Sales response', () => {
      const context = {
        customerSize: 'enterprise' as const,
        competitorMentioned: 'Zapier'
      };

      const response = service.generateContextualResponse(sampleTerm, context, 'jonny_sales');
      
      expect(response.content).toContain('unified API');
      expect(response.tone).toBe('conversational');
      expect(response.confidence).toBeGreaterThan(85);
    });
  });

  describe('getValueProposition', () => {
    it('should return AI agent value prop for AI use cases', () => {
      const aiTerm: GlossaryTerm = {
        ...sampleTerm,
        term: 'Context-Aware Agent',
        category: 'AI'
      };

      const context = {
        aiAgentUseCase: true,
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(aiTerm, context);
      
      expect(valueProp).toContain('data foundation');
      expect(valueProp).toContain('context-aware AI agents');
    });

    it('should return Workday value prop for Workday customers', () => {
      const workdayTerm: GlossaryTerm = {
        ...sampleTerm,
        term: 'Workday',
        category: 'Workday'
      };

      const context = {
        workdayCustomer: true,
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(workdayTerm, context);
      
      expect(valueProp).toContain('Workday integration');
      expect(valueProp).toContain('complex');
    });

    it('should return competitive value prop when competitor mentioned', () => {
      const context = {
        competitorMentioned: 'Zapier',
        customerSize: 'smb' as const
      };

      const valueProp = service.getValueProposition(sampleTerm, context);
      
      expect(valueProp).toContain('Zapier');
      expect(valueProp).toContain('enterprise-grade');
    });

    it('should return enterprise value prop for enterprise customers', () => {
      const context = {
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(sampleTerm, context);
      
      expect(valueProp).toContain('enterprise');
      expect(valueProp).toContain('security compliance');
    });
  });

  describe('handleTechnicalObjection', () => {
    it('should handle build vs buy objection', () => {
      const objection = "We can build this integration ourselves";
      const context = {
        customerSize: 'enterprise' as const,
        workdayCustomer: true
      };

      const response = service.handleTechnicalObjection(objection, context, 'standard');
      
      expect(response.content).toContain('build vs buy');
      expect(response.content).toContain('hidden costs');
      expect(response.content).toContain('Workday');
    });

    it('should handle complexity objection with Jonny Sales personality', () => {
      const objection = "This seems too complex for our team";
      const context = {
        customerSize: 'smb' as const,
        technicalEvaluation: true
      };

      const response = service.handleTechnicalObjection(objection, context, 'jonny_sales');
      
      expect(response.content).toContain('complexity');
      expect(response.tone).toBe('conversational');
      expect(response.content).toMatch(/Look,|Here's the thing/);
    });

    it('should handle security objection', () => {
      const objection = "We're concerned about security and compliance";
      const context = {
        customerSize: 'enterprise' as const
      };

      const response = service.handleTechnicalObjection(objection, context, 'standard');
      
      expect(response.content).toContain('SOC 2');
      expect(response.content).toContain('security');
      expect(response.content).toContain('compliance');
    });

    it('should handle cost objection', () => {
      const objection = "This is too expensive for our budget";
      const context = {
        customerSize: 'startup' as const
      };

      const response = service.handleTechnicalObjection(objection, context, 'standard');
      
      expect(response.content).toContain('cost');
      expect(response.content).toContain('opportunity cost');
    });
  });

  describe('competitive positioning', () => {
    it('should position against Zapier correctly', () => {
      const context = {
        competitorMentioned: 'Zapier',
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(sampleTerm, context);
      
      expect(valueProp).toContain('enterprise-grade');
      expect(valueProp).toContain('complex authentication');
      expect(valueProp).toContain('real-time sync');
    });

    it('should position against MuleSoft correctly', () => {
      const context = {
        competitorMentioned: 'MuleSoft',
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(sampleTerm, context);
      
      expect(valueProp).toContain('specialized expertise');
      expect(valueProp).toContain('6-12 month');
      expect(valueProp).toContain('modern API design');
    });

    it('should position against direct integration correctly', () => {
      const context = {
        competitorMentioned: 'direct integration',
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(sampleTerm, context);
      
      expect(valueProp).toContain('total cost of ownership');
      expect(valueProp).toContain('3-5x higher');
      expect(valueProp).toContain('opportunity cost');
    });
  });

  describe('AI agent use cases', () => {
    it('should emphasize data foundation for AI agents', () => {
      const context = {
        aiAgentUseCase: true,
        workdayCustomer: true
      };

      const workdayTerm: GlossaryTerm = {
        ...sampleTerm,
        term: 'Workday',
        category: 'Workday'
      };

      const valueProp = service.getValueProposition(workdayTerm, context);
      
      expect(valueProp).toContain('AI agents');
      expect(valueProp).toContain('employee data');
      expect(valueProp).toContain('data foundation');
    });

    it('should explain context-aware agents properly', () => {
      const contextAwareTerm: GlossaryTerm = {
        ...sampleTerm,
        term: 'Context-Aware Agent',
        category: 'AI'
      };

      const context = {
        aiAgentUseCase: true,
        customerSize: 'enterprise' as const
      };

      const valueProp = service.getValueProposition(contextAwareTerm, context);
      
      expect(valueProp).toContain('data foundation');
      expect(valueProp).toContain('context-aware AI agents');
      expect(valueProp).toContain('business systems');
    });
  });
});