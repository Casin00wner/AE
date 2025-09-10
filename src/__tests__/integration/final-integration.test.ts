/**
 * Final integration test suite
 * Tests the complete agent experience end-to-end
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { AgentIntegrationService } from '@/lib/agent/integration';
import { logger } from '@/lib/utils/logger';
import { ErrorHandler } from '@/lib/utils/error-handler';

describe('Final Integration Tests', () => {
  let agentService: AgentIntegrationService;
  let errorHandler: ErrorHandler;

  beforeAll(async () => {
    agentService = new AgentIntegrationService();
    errorHandler = new ErrorHandler();
  });

  describe('Agent Integration Service', () => {
    it('should initialize agent session successfully', async () => {
      const context = {
        userId: 'test-user-1',
        personality: 'standard' as const,
        sessionType: 'general' as const
      };

      const result = await agentService.initializeAgentSession(context);

      expect(result).toHaveProperty('welcomeMessage');
      expect(result).toHaveProperty('suggestedActions');
      expect(result).toHaveProperty('personalityOptions');
      expect(result.suggestedActions).toBeInstanceOf(Array);
      expect(result.suggestedActions.length).toBeGreaterThan(0);
    });

    it('should handle glossary queries correctly', async () => {
      const context = {
        userId: 'test-user-1',
        personality: 'standard' as const,
        sessionType: 'glossary' as const
      };

      const response = await agentService.handleAgentQuery('What is a unified API?', context);

      expect(response).toHaveProperty('content');
      expect(response).toHaveProperty('personality');
      expect(response.content).toContain('unified');
      expect(response.personality).toBe('standard');
    });

    it('should handle competitive intelligence queries', async () => {
      const context = {
        userId: 'test-user-1',
        personality: 'jonny_sales' as const,
        sessionType: 'competitive' as const,
        currentDeal: {
          id: 'deal-123',
          stage: 'discovery',
          competitors: ['Zapier', 'MuleSoft'],
          accountId: 'account-456'
        }
      };

      const response = await agentService.handleAgentQuery('How do we compare to Zapier?', context);

      expect(response).toHaveProperty('content');
      expect(response.personality).toBe('jonny_sales');
      expect(response.content.toLowerCase()).toMatch(/zapier|competitive|advantage/);
    });

    it('should provide contextual resources', async () => {
      const context = {
        userId: 'test-user-1',
        personality: 'standard' as const,
        sessionType: 'coaching' as const,
        customerContext: {
          domain: 'acme-corp.com',
          industry: 'Financial Services',
          techStack: ['Workday', 'Salesforce', 'AWS']
        }
      };

      const response = await agentService.handleAgentQuery('Help me prepare for a demo', context);

      expect(response).toHaveProperty('resources');
      if (response.resources) {
        expect(response.resources).toBeInstanceOf(Array);
        response.resources.forEach(resource => {
          expect(resource).toHaveProperty('title');
          expect(resource).toHaveProperty('url');
          expect(resource).toHaveProperty('type');
        });
      }
    });

    it('should handle different personality styles', async () => {
      const baseContext = {
        userId: 'test-user-1',
        sessionType: 'general' as const
      };

      const standardResponse = await agentService.handleAgentQuery(
        'I need help with objection handling',
        { ...baseContext, personality: 'standard' as const }
      );

      const jonnyResponse = await agentService.handleAgentQuery(
        'I need help with objection handling',
        { ...baseContext, personality: 'jonny_sales' as const }
      );

      expect(standardResponse.personality).toBe('standard');
      expect(jonnyResponse.personality).toBe('jonny_sales');
      
      // Jonny should have more casual language
      expect(jonnyResponse.content.toLowerCase()).toMatch(/look|here's|better to be/);
    });
  });

  describe('Error Handling', () => {
    it('should handle agent errors gracefully', async () => {
      const context = {
        userId: 'test-user-1',
        personality: 'standard' as const,
        sessionType: 'general' as const
      };

      const mockError = new Error('Test error');
      const response = errorHandler.handleAgentError(mockError, context);

      expect(response).toHaveProperty('content');
      expect(response).toHaveProperty('personality');
      expect(response).toHaveProperty('suggestions');
      expect(response.content).toContain('encountered an issue');
      expect(response.suggestions).toBeInstanceOf(Array);
    });

    it('should provide personality-specific error messages', async () => {
      const standardContext = {
        userId: 'test-user-1',
        personality: 'standard' as const,
        sessionType: 'general' as const
      };

      const jonnyContext = {
        userId: 'test-user-1',
        personality: 'jonny_sales' as const,
        sessionType: 'general' as const
      };

      const mockError = new Error('Test error');
      
      const standardResponse = errorHandler.handleAgentError(mockError, standardContext);
      const jonnyResponse = errorHandler.handleAgentError(mockError, jonnyContext);

      expect(standardResponse.content).toMatch(/encountered an issue|please try/i);
      expect(jonnyResponse.content).toMatch(/went sideways|don't worry/i);
    });
  });

  describe('Success Criteria Validation', () => {
    it('should demonstrate AE can access contextual competitive intelligence', async () => {
      const context = {
        userId: 'stackone-ae-1',
        personality: 'standard' as const,
        sessionType: 'competitive' as const,
        currentDeal: {
          id: 'attio-deal-123',
          stage: 'evaluation',
          competitors: ['Zapier', 'MuleSoft'],
          accountId: 'enterprise-account'
        }
      };

      const response = await agentService.handleAgentQuery(
        'What competitive intelligence do I need for this Zapier displacement?',
        context
      );

      expect(response.content).toBeTruthy();
      expect(response.content.toLowerCase()).toMatch(/zapier|competitive|advantage|positioning/);
      
      // Should provide actionable intelligence
      expect(response.suggestions).toBeDefined();
      expect(response.suggestions!.length).toBeGreaterThan(0);
    });

    it('should provide Haterade competitive intelligence', async () => {
      const context = {
        userId: 'stackone-ae-1',
        personality: 'jonny_sales' as const,
        sessionType: 'competitive' as const
      };

      const response = await agentService.handleAgentQuery('Give me some Haterade', context);

      expect(response.content).toBeTruthy();
      // Should acknowledge both strengths and weaknesses
      expect(response.content.toLowerCase()).toMatch(/market|feedback|competition|honest/);
    });

    it('should demonstrate Jonny Sales personality authenticity', async () => {
      const context = {
        userId: 'stackone-ae-1',
        personality: 'jonny_sales' as const,
        sessionType: 'coaching' as const
      };

      const response = await agentService.handleAgentQuery(
        'I\'m nervous about this big Workday integration deal',
        context
      );

      expect(response.content).toBeTruthy();
      expect(response.personality).toBe('jonny_sales');
      
      // Should include Jonny's signature phrases and encouraging tone
      expect(response.content.toLowerCase()).toMatch(
        /look|here's|better to be|sw sw sw|smart ass|dumb ass|you got this|already ahead/
      );
    });

    it('should provide seamless tool integration context', async () => {
      const context = {
        userId: 'stackone-ae-1',
        personality: 'standard' as const,
        sessionType: 'general' as const,
        currentDeal: {
          id: 'attio-deal-456',
          stage: 'proposal',
          competitors: ['MuleSoft'],
          accountId: 'enterprise-account-2'
        }
      };

      const response = await agentService.handleAgentQuery('What resources do I need?', context);

      expect(response.resources).toBeDefined();
      expect(response.resources!.length).toBeGreaterThan(0);
      
      // Should include GoLinks and other contextual resources
      const resourceTypes = response.resources!.map(r => r.type);
      expect(resourceTypes).toContain('golink');
    });

    it('should demonstrate measurable improvement potential', async () => {
      const context = {
        userId: 'stackone-ae-1',
        personality: 'standard' as const,
        sessionType: 'learning' as const
      };

      const response = await agentService.handleAgentQuery('How can I improve my performance?', context);

      expect(response.content).toBeTruthy();
      expect(response.suggestions).toBeDefined();
      expect(response.suggestions!.length).toBeGreaterThan(0);
      
      // Should suggest learning activities
      expect(response.suggestions!.some(s => 
        s.toLowerCase().includes('chop it up') || 
        s.toLowerCase().includes('quiz') || 
        s.toLowerCase().includes('learn')
      )).toBe(true);
    });
  });

  describe('Production Readiness', () => {
    it('should handle high query volume', async () => {
      const context = {
        userId: 'load-test-user',
        personality: 'standard' as const,
        sessionType: 'general' as const
      };

      const queries = Array.from({ length: 10 }, (_, i) => 
        `Test query ${i + 1}: What is StackOne?`
      );

      const startTime = Date.now();
      const responses = await Promise.all(
        queries.map(query => agentService.handleAgentQuery(query, context))
      );
      const endTime = Date.now();

      expect(responses).toHaveLength(10);
      responses.forEach(response => {
        expect(response).toHaveProperty('content');
        expect(response.content).toBeTruthy();
      });

      // Should handle 10 queries in reasonable time (< 30 seconds)
      expect(endTime - startTime).toBeLessThan(30000);
    });

    it('should maintain consistency across sessions', async () => {
      const context1 = {
        userId: 'consistency-test-1',
        personality: 'jonny_sales' as const,
        sessionType: 'general' as const
      };

      const context2 = {
        userId: 'consistency-test-2',
        personality: 'jonny_sales' as const,
        sessionType: 'general' as const
      };

      const query = 'What makes StackOne different?';
      
      const response1 = await agentService.handleAgentQuery(query, context1);
      const response2 = await agentService.handleAgentQuery(query, context2);

      // Both should be Jonny Sales personality
      expect(response1.personality).toBe('jonny_sales');
      expect(response2.personality).toBe('jonny_sales');
      
      // Both should contain StackOne-relevant content
      expect(response1.content.toLowerCase()).toMatch(/stackone|unified|api|integration/);
      expect(response2.content.toLowerCase()).toMatch(/stackone|unified|api|integration/);
    });

    it('should log interactions properly', async () => {
      const logSpy = vi.spyOn(logger, 'agentInteraction');
      
      const context = {
        userId: 'logging-test-user',
        personality: 'standard' as const,
        sessionType: 'general' as const
      };

      await agentService.handleAgentQuery('Test logging query', context);

      expect(logSpy).toHaveBeenCalled();
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('Agent query received'),
        expect.objectContaining({
          userId: 'logging-test-user',
          personality: 'standard'
        })
      );

      logSpy.mockRestore();
    });
  });
});

// Helper function to simulate user interactions
async function simulateUserWorkflow(agentService: AgentIntegrationService) {
  const userId = 'workflow-test-user';
  
  // 1. Initialize session
  const initResult = await agentService.initializeAgentSession({
    userId,
    personality: 'jonny_sales',
    sessionType: 'general'
  });

  // 2. Ask about glossary term
  const glossaryResponse = await agentService.handleAgentQuery(
    'What is a unified API?',
    { userId, personality: 'jonny_sales', sessionType: 'glossary' }
  );

  // 3. Get competitive intelligence
  const competitiveResponse = await agentService.handleAgentQuery(
    'How do we compare to Zapier?',
    { 
      userId, 
      personality: 'jonny_sales', 
      sessionType: 'competitive',
      currentDeal: {
        id: 'test-deal',
        stage: 'discovery',
        competitors: ['Zapier'],
        accountId: 'test-account'
      }
    }
  );

  // 4. Ask for coaching
  const coachingResponse = await agentService.handleAgentQuery(
    'Help me handle integration complexity objections',
    { userId, personality: 'jonny_sales', sessionType: 'coaching' }
  );

  return {
    initResult,
    glossaryResponse,
    competitiveResponse,
    coachingResponse
  };
}

describe('End-to-End User Workflow', () => {
  it('should complete full AE workflow successfully', async () => {
    const agentService = new AgentIntegrationService();
    const workflow = await simulateUserWorkflow(agentService);

    // Validate each step
    expect(workflow.initResult.welcomeMessage).toBeTruthy();
    expect(workflow.glossaryResponse.content).toContain('unified');
    expect(workflow.competitiveResponse.content.toLowerCase()).toMatch(/zapier|competitive/);
    expect(workflow.coachingResponse.content.toLowerCase()).toMatch(/objection|integration|complex/);

    // All responses should maintain Jonny Sales personality
    expect(workflow.glossaryResponse.personality).toBe('jonny_sales');
    expect(workflow.competitiveResponse.personality).toBe('jonny_sales');
    expect(workflow.coachingResponse.personality).toBe('jonny_sales');
  });
});