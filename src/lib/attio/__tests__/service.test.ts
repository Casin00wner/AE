import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AttioService } from '../service'
import { AttioOpportunity, AttioAccount, AttioContact } from '../types'

// Mock the dependencies
vi.mock('../../../lib/competitive-intelligence/service', () => ({
  getCompetitiveIntelligence: vi.fn().mockResolvedValue({
    threats: ['Competitor A has better pricing'],
    advantages: ['Superior API design', 'Better developer experience'],
    commonObjections: ['Too expensive', 'Complex integration'],
    positioning: ['Focus on unified API benefits', 'Highlight maintenance savings']
  })
}))

vi.mock('../../../lib/personality/service', () => ({
  getPersonalityResponse: vi.fn().mockImplementation((content, personality) => {
    if (personality === 'jonny_sales') {
      return Promise.resolve(`Look, ${content} - that's what matters here.`)
    }
    return Promise.resolve(`Based on the analysis, ${content}`)
  })
}))

vi.mock('../../../lib/sales-intelligence/service', () => ({
  getSalesIntelligence: vi.fn().mockResolvedValue({
    techStack: ['Workday', 'Salesforce', 'Slack'],
    recentNews: ['Company raised Series B', 'New CTO hired']
  })
}))

// Mock fetch globally
global.fetch = vi.fn()

describe('AttioService', () => {
  let attioService: AttioService
  
  const mockOpportunity: AttioOpportunity = {
    id: 'opp_123',
    name: 'Test Opportunity',
    stage: 'discovery',
    value: 50000,
    currency: 'USD',
    probability: 60,
    closeDate: '2024-03-15',
    accountId: 'acc_123',
    ownerId: 'user_123',
    competitors: ['Zapier', 'MuleSoft'],
    description: 'Test opportunity description',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }

  const mockAccount: AttioAccount = {
    id: 'acc_123',
    name: 'Test Company',
    domain: 'test.com',
    industry: 'Technology',
    size: '100-500',
    description: 'Test company description',
    website: 'https://test.com',
    techStack: ['Workday', 'Salesforce'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }

  const mockContacts: AttioContact[] = [
    {
      id: 'contact_123',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@test.com',
      title: 'CTO',
      accountId: 'acc_123',
      phone: '+1234567890',
      linkedinUrl: 'https://linkedin.com/in/johndoe',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Set up environment variables
    process.env.ATTIO_API_KEY = 'test-api-key'
    process.env.ATTIO_BASE_URL = 'https://api.attio.com/v2'
    process.env.ATTIO_ENABLED = 'true'
    
    attioService = new AttioService()
  })

  describe('API Integration', () => {
    it('should fetch opportunity data', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockOpportunity)
      } as Response)

      const result = await attioService.getOpportunity('opp_123')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.attio.com/v2/opportunities/opp_123',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-api-key',
            'Content-Type': 'application/json'
          })
        })
      )
      expect(result).toEqual(mockOpportunity)
    })

    it('should fetch account data', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockAccount)
      } as Response)

      const result = await attioService.getAccount('acc_123')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.attio.com/v2/accounts/acc_123',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-api-key'
          })
        })
      )
      expect(result).toEqual(mockAccount)
    })

    it('should handle API errors gracefully', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      } as Response)

      await expect(attioService.getOpportunity('invalid_id')).rejects.toThrow(
        'Attio API error: 404 Not Found'
      )
    })

    it('should throw error when not configured', async () => {
      process.env.ATTIO_ENABLED = 'false'
      const unconfiguredService = new AttioService()

      await expect(unconfiguredService.getOpportunity('opp_123')).rejects.toThrow(
        'Attio integration not configured'
      )
    })
  })

  describe('Contextual Intelligence Generation', () => {
    beforeEach(() => {
      const mockFetch = vi.mocked(fetch)
      
      // Mock API responses
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockOpportunity)
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockAccount)
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ data: mockContacts })
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ data: [] })
        } as Response)
    })

    it('should generate contextual intelligence for standard personality', async () => {
      const intelligence = await attioService.getContextualIntelligence('opp_123', 'standard')

      expect(intelligence).toMatchObject({
        opportunityId: 'opp_123',
        accountIntel: {
          techStack: expect.arrayContaining(['Workday', 'Salesforce']),
          competitors: ['Zapier', 'MuleSoft'],
          keyPersonnel: mockContacts
        },
        competitiveIntel: {
          threats: expect.arrayContaining(['Competitor A has better pricing']),
          advantages: expect.arrayContaining(['Superior API design'])
        },
        coachingSuggestions: expect.any(Array),
        nextSteps: expect.any(Array)
      })
    })

    it('should generate contextual intelligence for Jonny Sales personality', async () => {
      const intelligence = await attioService.getContextualIntelligence('opp_123', 'jonny_sales')

      expect(intelligence.coachingSuggestions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            personality: 'jonny_sales',
            description: expect.stringContaining('Look,')
          })
        ])
      )
    })

    it('should generate stage-specific coaching suggestions', async () => {
      const intelligence = await attioService.getContextualIntelligence('opp_123', 'standard')

      // Should have discovery stage suggestion
      expect(intelligence.coachingSuggestions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'next_steps',
            title: 'Discovery Phase Focus'
          })
        ])
      )
    })

    it('should generate competitive coaching when competitors present', async () => {
      const intelligence = await attioService.getContextualIntelligence('opp_123', 'standard')

      expect(intelligence.coachingSuggestions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'competitive_intel',
            title: 'Competitive Positioning'
          })
        ])
      )
    })

    it('should generate risk mitigation for low probability deals', async () => {
      // Mock low probability opportunity
      const lowProbOpportunity = { ...mockOpportunity, probability: 30 }
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(lowProbOpportunity)
      } as Response)

      const intelligence = await attioService.getContextualIntelligence('opp_123', 'standard')

      expect(intelligence.coachingSuggestions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'deal_risk',
            title: 'Deal Risk Mitigation'
          })
        ])
      )
    })
  })

  describe('Real-time Coaching', () => {
    it('should generate coaching for stage changes', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockOpportunity)
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockAccount)
        } as Response)

      const suggestions = await attioService.handleDealStageChange(
        'opp_123',
        'technical_evaluation',
        'discovery'
      )

      expect(suggestions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'next_steps',
            title: 'Technical Evaluation Stage'
          })
        ])
      )
    })

    it('should generate coaching for competitor additions', async () => {
      const suggestions = await attioService.handleCompetitorAdded('opp_123', 'Workato')

      expect(suggestions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'competitive_intel',
            title: 'New Competitor: Workato'
          })
        ])
      )
    })
  })

  describe('Webhook Handling', () => {
    it('should handle opportunity update webhooks', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockOpportunity)
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockAccount)
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ data: mockContacts })
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ data: [] })
        } as Response)

      const payload = {
        event: 'opportunity.updated',
        data: mockOpportunity,
        timestamp: '2024-01-01T00:00:00Z'
      }

      await expect(attioService.handleWebhook(payload)).resolves.not.toThrow()
    })

    it('should handle opportunity creation webhooks', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockAccount)
      } as Response)

      const payload = {
        event: 'opportunity.created',
        data: mockOpportunity,
        timestamp: '2024-01-01T00:00:00Z'
      }

      await expect(attioService.handleWebhook(payload)).resolves.not.toThrow()
    })

    it('should handle unknown webhook events gracefully', async () => {
      const payload = {
        event: 'unknown.event',
        data: {},
        timestamp: '2024-01-01T00:00:00Z'
      }

      await expect(attioService.handleWebhook(payload)).resolves.not.toThrow()
    })
  })

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      await expect(attioService.getOpportunity('opp_123')).rejects.toThrow('Network error')
    })

    it('should handle missing sales intelligence gracefully', async () => {
      const mockFetch = vi.mocked(fetch)
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockOpportunity)
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ ...mockAccount, domain: null })
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ data: mockContacts })
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ data: [] })
        } as Response)

      const intelligence = await attioService.getContextualIntelligence('opp_123', 'standard')

      expect(intelligence.accountIntel.techStack).toEqual(mockAccount.techStack)
      expect(intelligence.accountIntel.recentNews).toEqual([])
    })
  })
})