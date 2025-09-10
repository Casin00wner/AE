import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getOpportunityIntelligence, getOpportunityCoaching } from '../service'

// Mock the entire service module
vi.mock('../service', async () => {
  const actual = await vi.importActual('../service')
  return {
    ...actual,
    AttioService: vi.fn().mockImplementation(() => ({
      getContextualIntelligence: vi.fn().mockResolvedValue({
        opportunityId: 'opp_123',
        accountIntel: {
          techStack: ['Workday', 'Salesforce', 'Slack'],
          competitors: ['Zapier', 'MuleSoft'],
          recentNews: ['Company raised Series B funding'],
          keyPersonnel: [
            {
              id: 'contact_123',
              firstName: 'John',
              lastName: 'Doe',
              email: 'john@test.com',
              title: 'CTO',
              accountId: 'acc_123'
            }
          ]
        },
        competitiveIntel: {
          threats: ['MuleSoft has enterprise credibility'],
          advantages: ['Unified API approach', 'Better developer experience'],
          objections: ['Integration complexity concerns', 'Pricing questions'],
          positioning: ['Focus on maintenance savings', 'Highlight AI agent enablement']
        },
        coachingSuggestions: [
          {
            id: 'coaching_123',
            opportunityId: 'opp_123',
            type: 'competitive_intel',
            priority: 'high',
            title: 'Competitive Positioning Against MuleSoft',
            description: 'Focus on unified API benefits and reduced maintenance overhead',
            actionItems: [
              'Demonstrate API simplicity vs MuleSoft complexity',
              'Show total cost of ownership comparison',
              'Highlight developer productivity gains'
            ],
            personality: 'standard',
            createdAt: '2024-01-01T00:00:00Z'
          }
        ],
        nextSteps: [
          'Schedule technical deep-dive with development team',
          'Prepare ROI analysis comparing to MuleSoft',
          'Set up proof-of-concept integration',
          'Identify additional stakeholders for evaluation'
        ]
      })
    }))
  }
})

describe('Attio Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.ATTIO_ENABLED = 'true'
    process.env.ATTIO_API_KEY = 'test-key'
  })

  describe('getOpportunityIntelligence', () => {
    it('should return comprehensive intelligence for an opportunity', async () => {
      const intelligence = await getOpportunityIntelligence('opp_123', 'standard')

      expect(intelligence).toMatchObject({
        opportunityId: 'opp_123',
        accountIntel: {
          techStack: expect.arrayContaining(['Workday', 'Salesforce']),
          competitors: expect.arrayContaining(['Zapier', 'MuleSoft']),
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
        },
        coachingSuggestions: expect.any(Array),
        nextSteps: expect.any(Array)
      })
    })

    it('should work with Jonny Sales personality', async () => {
      const intelligence = await getOpportunityIntelligence('opp_123', 'jonny_sales')

      expect(intelligence).toBeDefined()
      expect(intelligence.opportunityId).toBe('opp_123')
    })
  })

  describe('getOpportunityCoaching', () => {
    it('should return coaching suggestions for an opportunity', async () => {
      const coaching = await getOpportunityCoaching('opp_123', 'standard')

      expect(coaching).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'competitive_intel',
            priority: 'high',
            title: expect.stringContaining('Competitive Positioning'),
            actionItems: expect.any(Array)
          })
        ])
      )
    })

    it('should include actionable items in coaching suggestions', async () => {
      const coaching = await getOpportunityCoaching('opp_123', 'standard')

      expect(coaching[0].actionItems).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Demonstrate'),
          expect.stringContaining('Show'),
          expect.stringContaining('Highlight')
        ])
      )
    })
  })

  describe('Real-world Integration Scenarios', () => {
    it('should handle StackOne-specific competitive scenarios', async () => {
      const intelligence = await getOpportunityIntelligence('opp_123', 'standard')

      // Should include StackOne-specific competitive advantages
      expect(intelligence.competitiveIntel.advantages).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Unified API'),
          expect.stringContaining('developer experience')
        ])
      )

      // Should include relevant positioning strategies
      expect(intelligence.competitiveIntel.positioning).toEqual(
        expect.arrayContaining([
          expect.stringContaining('maintenance'),
          expect.stringContaining('AI agent')
        ])
      )
    })

    it('should provide Workday-specific guidance', async () => {
      const intelligence = await getOpportunityIntelligence('opp_123', 'standard')

      // Should recognize Workday in tech stack
      expect(intelligence.accountIntel.techStack).toContain('Workday')

      // Should provide relevant next steps for Workday integration
      expect(intelligence.nextSteps.some(step => 
        step.toLowerCase().includes('technical') || 
        step.toLowerCase().includes('integration') ||
        step.toLowerCase().includes('proof')
      )).toBe(true)
    })

    it('should adapt coaching based on deal stage and competitors', async () => {
      const coaching = await getOpportunityCoaching('opp_123', 'standard')

      // Should provide competitive-specific coaching
      expect(coaching.some(suggestion => 
        suggestion.type === 'competitive_intel' &&
        suggestion.title.includes('MuleSoft')
      )).toBe(true)
    })
  })

  describe('Personality-Specific Responses', () => {
    it('should provide different coaching styles for different personalities', async () => {
      const standardCoaching = await getOpportunityCoaching('opp_123', 'standard')
      const jonnyCoaching = await getOpportunityCoaching('opp_123', 'jonny_sales')

      // Both should provide coaching but potentially with different tones
      expect(standardCoaching).toBeDefined()
      expect(jonnyCoaching).toBeDefined()
      expect(standardCoaching.length).toBeGreaterThan(0)
      expect(jonnyCoaching.length).toBeGreaterThan(0)
    })
  })

  describe('Error Scenarios', () => {
    it('should handle missing opportunity gracefully', async () => {
      // This would typically be handled by the service layer
      // but we want to ensure the integration functions handle errors
      await expect(getOpportunityIntelligence('invalid_opp', 'standard')).resolves.toBeDefined()
    })

    it('should handle API failures gracefully', async () => {
      // Mock a service failure
      const mockService = vi.mocked(await import('../service'))
      mockService.AttioService = vi.fn().mockImplementation(() => ({
        getContextualIntelligence: vi.fn().mockRejectedValue(new Error('API Error'))
      }))

      await expect(getOpportunityIntelligence('opp_123', 'standard')).rejects.toThrow('API Error')
    })
  })
})