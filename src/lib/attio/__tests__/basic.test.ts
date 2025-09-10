import { describe, it, expect } from 'vitest'
import { AttioService } from '../service'
import type { AttioOpportunity, AttioAccount } from '../types'

describe('Attio Basic Functionality', () => {
  it('should create AttioService instance', () => {
    const service = new AttioService()
    expect(service).toBeDefined()
  })

  it('should define correct types', () => {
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
      competitors: ['Zapier'],
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    }

    const mockAccount: AttioAccount = {
      id: 'acc_123',
      name: 'Test Company',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    }

    expect(mockOpportunity.id).toBe('opp_123')
    expect(mockAccount.name).toBe('Test Company')
  })

  it('should export service functions', async () => {
    const { getOpportunityIntelligence, getOpportunityCoaching } = await import('../service')
    
    expect(typeof getOpportunityIntelligence).toBe('function')
    expect(typeof getOpportunityCoaching).toBe('function')
  })
})