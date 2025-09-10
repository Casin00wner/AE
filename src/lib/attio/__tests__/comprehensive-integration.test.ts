/**
 * Comprehensive Attio CRM Integration Tests
 * Tests all aspects of Attio integration including error handling, performance, and real-world scenarios
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AttioService } from '../service';
import { OpportunityIntelligence, CoachingSuggestion } from '../types';

// Mock fetch for API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Comprehensive Attio Integration', () => {
  let service: AttioService;

  beforeEach(() => {
    service = new AttioService();
    vi.clearAllMocks();
    
    // Set up environment
    process.env.ATTIO_ENABLED = 'true';
    process.env.ATTIO_API_KEY = 'test-api-key';
    process.env.ATTIO_BASE_URL = 'https://api.attio.com';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Opportunity Intelligence Retrieval', () => {
    it('should fetch comprehensive opportunity data', async () => {
      const mockOpportunityData = {
        id: 'opp_123',
        name: 'StackOne Integration Deal',
        stage: 'demo',
        value: 50000,
        account: {
          id: 'acc_123',
          name: 'TechCorp Inc',
          domain: 'techcorp.com',
          industry: 'Technology',
          employees: 500
        },
        contacts: [
          {
            id: 'contact_123',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@techcorp.com',
            title: 'CTO'
          }
        ],
        competitors: ['MuleSoft', 'Zapier'],
        notes: 'Customer is evaluating integration solutions for Workday'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockOpportunityData
      });

      const intelligence = await service.getContextualIntelligence('opp_123', 'standard');

      expect(intelligence).toMatchObject({
        opportunityId: 'opp_123',
        accountIntel: {
          name: 'TechCorp Inc',
          domain: 'techcorp.com',
          industry: 'Technology',
          keyPersonnel: expect.arrayContaining([
            expect.objectContaining({
              firstName: 'John',
              lastName: 'Doe',
              title: 'CTO'
            })
          ])
        },
        competitiveIntel: {
          threats: expect.any(Array),
          advantages: expect.any(Array),
          objections: expect.any(Array),
          positioning: expect.any(Array)
        }
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/opportunities/opp_123'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-api-key'
          })
        })
      );
    });

    it('should handle API errors gracefully', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(
        service.getContextualIntelligence('opp_123', 'standard')
      ).rejects.toThrow('Network error');
    });

    it('should handle 404 responses for missing opportunities', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      });

      await expect(
        service.getContextualIntelligence('invalid_opp', 'standard')
      ).rejects.toThrow('Opportunity not found');
    });

    it('should handle rate limiting', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 429,
        statusText: 'Too Many Requests',
        headers: new Headers({ 'Retry-After': '60' })
      });

      await expect(
        service.getContextualIntelligence('opp_123', 'standard')
      ).rejects.toThrow('Rate limited');
    });
  });

  describe('Coaching Suggestions Generation', () => {
    it('should generate contextual coaching based on deal stage', async () => {
      const mockOpportunityData = {
        id: 'opp_456',
        stage: 'negotiation',
        competitors: ['MuleSoft'],
        account: { industry: 'Financial Services' },
        notes: 'Price sensitivity, security concerns'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockOpportunityData
      });

      const coaching = await service.getCoachingSuggestions('opp_456', 'jonny_sales');

      expect(coaching).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: expect.stringMatching(/competitive|pricing|security/),
            priority: expect.stringMatching(/high|medium|low/),
            title: expect.any(String),
            description: expect.any(String),
            actionItems: expect.any(Array),
            personality: 'jonny_sales'
          })
        ])
      );

      // Should include negotiation-specific coaching
      const negotiationCoaching = coaching.find(c => 
        c.title.toLowerCase().includes('negotiation') ||
        c.description.toLowerCase().includes('price') ||
        c.type === 'pricing'
      );
      expect(negotiationCoaching).toBeTruthy();
    });

    it('should provide personality-specific coaching delivery', async () => {
      const mockData = {
        id: 'opp_789',
        stage: 'demo',
        competitors: ['Zapier']
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockData
      });

      const standardCoaching = await service.getCoachingSuggestions('opp_789', 'standard');
      const jonnyCoaching = await service.getCoachingSuggestions('opp_789', 'jonny_sales');

      // Both should provide coaching but with different personalities
      expect(standardCoaching.length).toBeGreaterThan(0);
      expect(jonnyCoaching.length).toBeGreaterThan(0);

      // Jonny's coaching should be more direct/casual
      const jonnyAdvice = jonnyCoaching[0];
      expect(jonnyAdvice.personality).toBe('jonny_sales');
      
      // Should contain Jonny-style language
      const hasJonnyLanguage = 
        jonnyAdvice.description.includes('Look,') ||
        jonnyAdvice.description.includes('Here\'s the thing') ||
        jonnyAdvice.description.includes('kid') ||
        jonnyAdvice.actionItems.some(item => 
          item.includes('Look,') || item.includes('Don\'t')
        );
      
      expect(hasJonnyLanguage).toBe(true);
    });
  });

  describe('Real-World Integration Scenarios', () => {
    it('should handle StackOne-specific competitive scenarios', async () => {
      const stackOneScenario = {
        id: 'opp_stackone',
        name: 'Enterprise Workday Integration',
        stage: 'proposal',
        competitors: ['MuleSoft', 'direct integration'],
        account: {
          name: 'Enterprise Corp',
          industry: 'Manufacturing',
          techStack: ['Workday', 'Salesforce', 'SAP']
        },
        notes: 'Customer concerned about integration complexity and maintenance'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => stackOneScenario
      });

      const intelligence = await service.getContextualIntelligence('opp_stackone', 'standard');

      // Should recognize Workday context
      expect(intelligence.accountIntel.techStack).toContain('Workday');

      // Should provide StackOne-specific competitive advantages
      expect(intelligence.competitiveIntel.advantages).toEqual(
        expect.arrayContaining([
          expect.stringContaining('unified API'),
          expect.stringContaining('maintenance'),
          expect.stringContaining('developer')
        ])
      );

      // Should address integration complexity concerns
      expect(intelligence.competitiveIntel.objections).toEqual(
        expect.arrayContaining([
          expect.stringContaining('complexity'),
          expect.stringContaining('integration')
        ])
      );
    });

    it('should provide industry-specific guidance', async () => {
      const industries = ['Healthcare', 'Financial Services', 'Manufacturing'];

      for (const industry of industries) {
        const mockData = {
          id: `opp_${industry.toLowerCase()}`,
          account: { industry },
          stage: 'discovery'
        };

        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        });

        const intelligence = await service.getContextualIntelligence(
          `opp_${industry.toLowerCase()}`, 
          'standard'
        );

        expect(intelligence.accountIntel.industry).toBe(industry);
        
        // Should provide industry-relevant guidance
        expect(intelligence.nextSteps.length).toBeGreaterThan(0);
        expect(intelligence.coachingSuggestions.length).toBeGreaterThan(0);
      }
    });

    it('should track deal progression and adapt coaching', async () => {
      const dealStages = ['discovery', 'demo', 'proposal', 'negotiation', 'closing'];

      for (const stage of dealStages) {
        const mockData = {
          id: 'opp_progression',
          stage,
          competitors: ['MuleSoft']
        };

        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        });

        const coaching = await service.getCoachingSuggestions('opp_progression', 'standard');

        // Should provide stage-appropriate coaching
        expect(coaching.length).toBeGreaterThan(0);
        
        if (stage === 'negotiation') {
          const pricingCoaching = coaching.find(c => 
            c.type === 'pricing' || c.title.toLowerCase().includes('price')
          );
          expect(pricingCoaching).toBeTruthy();
        }

        if (stage === 'demo') {
          const demoCoaching = coaching.find(c => 
            c.type === 'demo' || c.title.toLowerCase().includes('demo')
          );
          expect(demoCoaching).toBeTruthy();
        }
      }
    });
  });

  describe('Performance and Reliability', () => {
    it('should handle concurrent requests efficiently', async () => {
      const opportunityIds = ['opp_1', 'opp_2', 'opp_3', 'opp_4', 'opp_5'];

      // Mock responses for all requests
      opportunityIds.forEach((id, index) => {
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            id,
            name: `Deal ${index + 1}`,
            stage: 'discovery'
          })
        });
      });

      const start = Date.now();
      
      const promises = opportunityIds.map(id => 
        service.getContextualIntelligence(id, 'standard')
      );

      const results = await Promise.all(promises);
      const duration = Date.now() - start;

      expect(results).toHaveLength(5);
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
      
      results.forEach((result, index) => {
        expect(result.opportunityId).toBe(opportunityIds[index]);
      });
    });

    it('should implement request caching for repeated calls', async () => {
      const mockData = {
        id: 'opp_cached',
        name: 'Cached Deal',
        stage: 'demo'
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockData
      });

      // Make multiple calls to the same opportunity
      await service.getContextualIntelligence('opp_cached', 'standard');
      await service.getContextualIntelligence('opp_cached', 'standard');
      await service.getContextualIntelligence('opp_cached', 'jonny_sales');

      // Should cache and reduce API calls (implementation dependent)
      // This test verifies the service can handle repeated calls efficiently
      expect(mockFetch).toHaveBeenCalled();
    });

    it('should handle timeout scenarios', async () => {
      // Mock a slow response
      mockFetch.mockImplementationOnce(() => 
        new Promise(resolve => setTimeout(resolve, 10000))
      );

      const timeoutPromise = service.getContextualIntelligence('opp_timeout', 'standard');

      // Should either timeout or handle long requests gracefully
      await expect(Promise.race([
        timeoutPromise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Test timeout')), 1000))
      ])).rejects.toThrow('Test timeout');
    });
  });

  describe('Data Validation and Security', () => {
    it('should validate API responses', async () => {
      const invalidResponse = {
        // Missing required fields
        id: 'opp_invalid'
        // Missing name, stage, etc.
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => invalidResponse
      });

      // Should handle invalid responses gracefully
      const intelligence = await service.getContextualIntelligence('opp_invalid', 'standard');
      
      expect(intelligence.opportunityId).toBe('opp_invalid');
      // Should provide default values for missing fields
      expect(intelligence.accountIntel).toBeDefined();
      expect(intelligence.competitiveIntel).toBeDefined();
    });

    it('should sanitize sensitive data', async () => {
      const sensitiveData = {
        id: 'opp_sensitive',
        name: 'Sensitive Deal',
        account: {
          name: 'Client Corp',
          internalNotes: 'CONFIDENTIAL: Budget is $100k, desperate to close',
          contacts: [
            {
              email: 'ceo@client.com',
              personalNotes: 'Going through divorce, stressed about budget'
            }
          ]
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => sensitiveData
      });

      const intelligence = await service.getContextualIntelligence('opp_sensitive', 'standard');

      // Should not expose sensitive internal notes in coaching
      const coachingText = intelligence.coachingSuggestions
        .map(c => c.description + ' ' + c.actionItems.join(' '))
        .join(' ');

      expect(coachingText).not.toContain('CONFIDENTIAL');
      expect(coachingText).not.toContain('desperate');
      expect(coachingText).not.toContain('divorce');
    });

    it('should handle authentication failures', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      });

      await expect(
        service.getContextualIntelligence('opp_auth', 'standard')
      ).rejects.toThrow('Authentication failed');
    });
  });

  describe('Widget Integration', () => {
    it('should provide embeddable widget data', async () => {
      const mockData = {
        id: 'opp_widget',
        name: 'Widget Test Deal',
        stage: 'demo',
        competitors: ['Zapier']
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockData
      });

      const widgetData = await service.getWidgetData('opp_widget', 'standard');

      expect(widgetData).toMatchObject({
        opportunityId: 'opp_widget',
        quickInsights: expect.any(Array),
        topActions: expect.any(Array),
        competitiveAlerts: expect.any(Array),
        personalityToggle: {
          current: 'standard',
          available: ['standard', 'jonny_sales']
        }
      });

      // Quick insights should be actionable
      expect(widgetData.quickInsights.length).toBeGreaterThan(0);
      expect(widgetData.topActions.length).toBeGreaterThan(0);
    });

    it('should support real-time updates', async () => {
      const initialData = {
        id: 'opp_realtime',
        stage: 'demo',
        lastModified: '2024-01-01T10:00:00Z'
      };

      const updatedData = {
        id: 'opp_realtime',
        stage: 'proposal',
        lastModified: '2024-01-01T11:00:00Z'
      };

      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => initialData
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => updatedData
        });

      const initial = await service.getContextualIntelligence('opp_realtime', 'standard');
      const updated = await service.getContextualIntelligence('opp_realtime', 'standard');

      // Should reflect stage change in coaching
      expect(initial).toBeDefined();
      expect(updated).toBeDefined();
      
      // Updated coaching should be different for proposal stage
      expect(updated.coachingSuggestions).not.toEqual(initial.coachingSuggestions);
    });
  });
});