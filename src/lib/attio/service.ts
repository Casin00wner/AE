import { 
  AttioOpportunity, 
  AttioAccount, 
  AttioContact, 
  AttioActivity,
  AttioCoachingSuggestion,
  AttioContextualIntelligence,
  AttioIntegrationConfig
} from './types'
import { config } from '../config'
import { getCompetitiveIntelligence } from '../competitive-intelligence/service'
import { getPersonalityResponse } from '../personality/service'
import { getSalesIntelligence } from '../sales-intelligence/service'

export class AttioService {
  private config: AttioIntegrationConfig
  
  constructor() {
    this.config = {
      apiKey: process.env.ATTIO_API_KEY || '',
      baseUrl: process.env.ATTIO_BASE_URL || 'https://api.attio.com/v2',
      webhookSecret: process.env.ATTIO_WEBHOOK_SECRET || '',
      enabled: process.env.ATTIO_ENABLED === 'true'
    }
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (!this.config.enabled || !this.config.apiKey) {
      throw new Error('Attio integration not configured')
    }

    const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    })

    if (!response.ok) {
      throw new Error(`Attio API error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  // Opportunity Management
  async getOpportunity(opportunityId: string): Promise<AttioOpportunity> {
    return this.makeRequest<AttioOpportunity>(`/opportunities/${opportunityId}`)
  }

  async getOpportunities(filters?: { accountId?: string; ownerId?: string; stage?: string }): Promise<AttioOpportunity[]> {
    const params = new URLSearchParams()
    if (filters?.accountId) params.append('account_id', filters.accountId)
    if (filters?.ownerId) params.append('owner_id', filters.ownerId)
    if (filters?.stage) params.append('stage', filters.stage)
    
    const queryString = params.toString()
    const endpoint = queryString ? `/opportunities?${queryString}` : '/opportunities'
    
    const response = await this.makeRequest<{ data: AttioOpportunity[] }>(endpoint)
    return response.data
  }

  async updateOpportunity(opportunityId: string, updates: Partial<AttioOpportunity>): Promise<AttioOpportunity> {
    return this.makeRequest<AttioOpportunity>(`/opportunities/${opportunityId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    })
  }

  // Account Management
  async getAccount(accountId: string): Promise<AttioAccount> {
    return this.makeRequest<AttioAccount>(`/accounts/${accountId}`)
  }

  async getAccountContacts(accountId: string): Promise<AttioContact[]> {
    const response = await this.makeRequest<{ data: AttioContact[] }>(`/accounts/${accountId}/contacts`)
    return response.data
  }

  // Activity Management
  async getOpportunityActivities(opportunityId: string): Promise<AttioActivity[]> {
    const response = await this.makeRequest<{ data: AttioActivity[] }>(`/opportunities/${opportunityId}/activities`)
    return response.data
  }

  async createActivity(activity: Omit<AttioActivity, 'id' | 'createdAt'>): Promise<AttioActivity> {
    return this.makeRequest<AttioActivity>('/activities', {
      method: 'POST',
      body: JSON.stringify(activity)
    })
  }

  // Contextual Intelligence Generation
  async getContextualIntelligence(opportunityId: string, personality: 'standard' | 'jonny_sales' = 'standard'): Promise<AttioContextualIntelligence> {
    try {
      // Get opportunity and account data
      const opportunity = await this.getOpportunity(opportunityId)
      const account = await this.getAccount(opportunity.accountId)
      const contacts = await this.getAccountContacts(opportunity.accountId)
      const activities = await this.getOpportunityActivities(opportunityId)

      // Get competitive intelligence
      const competitiveIntel = await getCompetitiveIntelligence({
        competitors: opportunity.competitors,
        industry: account.industry,
        dealSize: opportunity.value.toString()
      })

      // Get sales intelligence if domain available
      let salesIntel = null
      if (account.domain) {
        try {
          salesIntel = await getSalesIntelligence(account.domain)
        } catch (error) {
          console.warn('Sales intelligence not available:', error)
        }
      }

      // Generate coaching suggestions
      const coachingSuggestions = await this.generateCoachingSuggestions(
        opportunity, 
        account, 
        competitiveIntel,
        personality
      )

      // Generate next steps
      const nextSteps = await this.generateNextSteps(opportunity, activities, personality)

      return {
        opportunityId,
        accountIntel: {
          techStack: salesIntel?.techStack || account.techStack || [],
          competitors: opportunity.competitors,
          recentNews: salesIntel?.recentNews || [],
          keyPersonnel: contacts
        },
        competitiveIntel: {
          threats: competitiveIntel.threats || [],
          advantages: competitiveIntel.advantages || [],
          objections: competitiveIntel.commonObjections || [],
          positioning: competitiveIntel.positioning || []
        },
        coachingSuggestions,
        nextSteps
      }
    } catch (error) {
      console.error('Error generating contextual intelligence:', error)
      throw error
    }
  }

  // Coaching Suggestions
  private async generateCoachingSuggestions(
    opportunity: AttioOpportunity,
    account: AttioAccount,
    competitiveIntel: any,
    personality: 'standard' | 'jonny_sales'
  ): Promise<AttioCoachingSuggestion[]> {
    const suggestions: AttioCoachingSuggestion[] = []

    // Stage-based suggestions
    if (opportunity.stage === 'discovery') {
      suggestions.push({
        id: `discovery-${opportunity.id}`,
        opportunityId: opportunity.id,
        type: 'next_steps',
        priority: 'high',
        title: 'Discovery Phase Focus',
        description: await getPersonalityResponse(
          `Focus on understanding their current integration challenges and pain points. Ask about their Workday setup, current API integrations, and developer resources.`,
          personality,
          { dealStage: 'discovery', industry: account.industry }
        ),
        actionItems: [
          'Map their current integration architecture',
          'Identify key technical stakeholders',
          'Understand their AI agent roadmap'
        ],
        personality,
        createdAt: new Date().toISOString()
      })
    }

    // Competitive threats
    if (opportunity.competitors.length > 0) {
      suggestions.push({
        id: `competitive-${opportunity.id}`,
        opportunityId: opportunity.id,
        type: 'competitive_intel',
        priority: 'high',
        title: 'Competitive Positioning',
        description: await getPersonalityResponse(
          `You're up against ${opportunity.competitors.join(', ')}. Focus on StackOne's unified API advantage and how it enables context-aware AI agents.`,
          personality,
          { competitors: opportunity.competitors, dealStage: opportunity.stage }
        ),
        actionItems: [
          'Highlight unified API benefits vs point-to-point integrations',
          'Demonstrate AI agent context capabilities',
          'Address integration maintenance overhead'
        ],
        personality,
        createdAt: new Date().toISOString()
      })
    }

    // Deal risk assessment
    if (opportunity.probability < 50) {
      suggestions.push({
        id: `risk-${opportunity.id}`,
        opportunityId: opportunity.id,
        type: 'deal_risk',
        priority: 'high',
        title: 'Deal Risk Mitigation',
        description: await getPersonalityResponse(
          `This deal shows risk signals. Focus on building champion relationships and addressing technical concerns early.`,
          personality,
          { dealStage: opportunity.stage, probability: opportunity.probability }
        ),
        actionItems: [
          'Schedule technical deep-dive session',
          'Identify and engage additional stakeholders',
          'Provide proof-of-concept or pilot opportunity'
        ],
        personality,
        createdAt: new Date().toISOString()
      })
    }

    return suggestions
  }

  private async generateNextSteps(
    opportunity: AttioOpportunity,
    activities: AttioActivity[],
    personality: 'standard' | 'jonny_sales'
  ): Promise<string[]> {
    const recentActivities = activities
      .filter(a => new Date(a.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const context = {
      stage: opportunity.stage,
      recentActivity: recentActivities[0]?.type || 'none',
      competitors: opportunity.competitors
    }

    const nextStepsPrompt = `Based on the deal stage "${opportunity.stage}" and recent activity, suggest 3-4 specific next steps for this StackOne opportunity.`
    
    const response = await getPersonalityResponse(nextStepsPrompt, personality, context)
    
    // Parse response into actionable steps
    return response.split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => line.replace(/^[-*]\s*/, '').trim())
      .slice(0, 4)
  }

  // Real-time coaching based on deal changes
  async handleDealStageChange(opportunityId: string, newStage: string, previousStage: string): Promise<AttioCoachingSuggestion[]> {
    const opportunity = await this.getOpportunity(opportunityId)
    const account = await this.getAccount(opportunity.accountId)
    
    const suggestions: AttioCoachingSuggestion[] = []

    // Stage progression coaching
    if (newStage === 'technical_evaluation') {
      suggestions.push({
        id: `tech-eval-${opportunityId}`,
        opportunityId,
        type: 'next_steps',
        priority: 'high',
        title: 'Technical Evaluation Stage',
        description: 'Customer is evaluating technical fit. Focus on API documentation, integration complexity, and developer experience.',
        actionItems: [
          'Provide comprehensive API documentation',
          'Schedule technical demo with their developers',
          'Share integration timeline and support resources'
        ],
        personality: 'standard',
        createdAt: new Date().toISOString()
      })
    }

    if (newStage === 'negotiation') {
      suggestions.push({
        id: `negotiation-${opportunityId}`,
        opportunityId,
        type: 'next_steps',
        priority: 'high',
        title: 'Negotiation Phase',
        description: 'Deal is in negotiation. Focus on value justification and addressing final concerns.',
        actionItems: [
          'Prepare ROI analysis and cost comparison',
          'Address any remaining technical objections',
          'Involve executive sponsor if needed'
        ],
        personality: 'standard',
        createdAt: new Date().toISOString()
      })
    }

    return suggestions
  }

  // Competitor addition coaching
  async handleCompetitorAdded(opportunityId: string, competitor: string): Promise<AttioCoachingSuggestion[]> {
    const competitiveIntel = await getCompetitiveIntelligence({
      competitors: [competitor],
      context: 'new_competitor_added'
    })

    return [{
      id: `competitor-added-${opportunityId}`,
      opportunityId,
      type: 'competitive_intel',
      priority: 'high',
      title: `New Competitor: ${competitor}`,
      description: `${competitor} has been added to this deal. Here's how to position against them.`,
      actionItems: competitiveIntel.positioning || [
        `Research ${competitor}'s recent wins and losses`,
        'Prepare differentiation talking points',
        'Schedule competitive positioning call'
      ],
      personality: 'standard',
      createdAt: new Date().toISOString()
    }]
  }

  // Webhook handler for real-time updates
  async handleWebhook(payload: any): Promise<void> {
    try {
      switch (payload.event) {
        case 'opportunity.updated':
          await this.handleOpportunityUpdate(payload.data)
          break
        case 'opportunity.created':
          await this.handleOpportunityCreated(payload.data)
          break
        case 'account.updated':
          await this.handleAccountUpdate(payload.data)
          break
        case 'activity.created':
          await this.handleActivityCreated(payload.data)
          break
      }
    } catch (error) {
      console.error('Webhook handling error:', error)
      throw error
    }
  }

  private async handleOpportunityUpdate(opportunity: AttioOpportunity): Promise<void> {
    // Generate new contextual intelligence when opportunity changes
    const intelligence = await this.getContextualIntelligence(opportunity.id)
    
    // Store or broadcast the updated intelligence
    // This would typically trigger UI updates or notifications
    console.log('Opportunity updated, new intelligence generated:', intelligence)
  }

  private async handleOpportunityCreated(opportunity: AttioOpportunity): Promise<void> {
    // Generate initial coaching suggestions for new opportunities
    const suggestions = await this.generateCoachingSuggestions(
      opportunity,
      await this.getAccount(opportunity.accountId),
      {},
      'standard'
    )
    
    console.log('New opportunity created, initial coaching generated:', suggestions)
  }

  private async handleAccountUpdate(account: AttioAccount): Promise<void> {
    // Update account intelligence when account data changes
    console.log('Account updated:', account.id)
  }

  private async handleActivityCreated(activity: AttioActivity): Promise<void> {
    // Generate coaching based on new activity
    if (activity.opportunityId) {
      const intelligence = await this.getContextualIntelligence(activity.opportunityId)
      console.log('New activity created, updated intelligence:', intelligence)
    }
  }
}

export const attioService = new AttioService()

// Helper functions for external use
export async function getOpportunityIntelligence(opportunityId: string, personality: 'standard' | 'jonny_sales' = 'standard') {
  return attioService.getContextualIntelligence(opportunityId, personality)
}

export async function getOpportunityCoaching(opportunityId: string, personality: 'standard' | 'jonny_sales' = 'standard') {
  const intelligence = await attioService.getContextualIntelligence(opportunityId, personality)
  return intelligence.coachingSuggestions
}

export async function handleAttioWebhook(payload: any) {
  return attioService.handleWebhook(payload)
}