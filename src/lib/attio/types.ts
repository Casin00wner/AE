export interface AttioOpportunity {
  id: string
  name: string
  stage: string
  value: number
  currency: string
  probability: number
  closeDate: string
  accountId: string
  ownerId: string
  competitors: string[]
  description?: string
  createdAt: string
  updatedAt: string
}

export interface AttioAccount {
  id: string
  name: string
  domain?: string
  industry?: string
  size?: string
  description?: string
  website?: string
  techStack?: string[]
  createdAt: string
  updatedAt: string
}

export interface AttioContact {
  id: string
  firstName: string
  lastName: string
  email: string
  title?: string
  accountId: string
  phone?: string
  linkedinUrl?: string
  createdAt: string
  updatedAt: string
}

export interface AttioActivity {
  id: string
  type: 'call' | 'email' | 'meeting' | 'note' | 'task'
  subject: string
  description?: string
  opportunityId?: string
  accountId?: string
  contactId?: string
  userId: string
  completedAt?: string
  createdAt: string
}

export interface AttioWebhookPayload {
  event: 'opportunity.updated' | 'opportunity.created' | 'account.updated' | 'activity.created'
  data: AttioOpportunity | AttioAccount | AttioActivity
  timestamp: string
}

export interface AttioCoachingSuggestion {
  id: string
  opportunityId: string
  type: 'competitive_intel' | 'objection_handling' | 'next_steps' | 'deal_risk'
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  actionItems: string[]
  personality: 'standard' | 'jonny_sales'
  createdAt: string
}

export interface AttioContextualIntelligence {
  opportunityId: string
  accountIntel: {
    techStack: string[]
    competitors: string[]
    recentNews: string[]
    keyPersonnel: AttioContact[]
  }
  competitiveIntel: {
    threats: string[]
    advantages: string[]
    objections: string[]
    positioning: string[]
  }
  coachingSuggestions: AttioCoachingSuggestion[]
  nextSteps: string[]
}

export interface AttioIntegrationConfig {
  apiKey: string
  baseUrl: string
  webhookSecret: string
  enabled: boolean
}