/**
 * GoLinks Integration Types
 * 
 * Defines the data models and interfaces for the GoLinks integration system
 * that provides smart navigation and contextual resource recommendations.
 */

export interface GoLink {
  id: string;
  shortName: string; // The "go/xyz" part
  fullUrl: string;
  description: string;
  category: 'competitive' | 'technical' | 'process' | 'template' | 'training';
  relevantContexts: string[];
  usageCount: number;
  createdBy: string;
  createdAt: Date;
  lastAccessed: Date;
  isActive: boolean;
  tags: string[];
}

export interface ResourceRecommendation {
  type: 'battle_card' | 'case_study' | 'technical_doc' | 'demo_script' | 'pricing_guide';
  title: string;
  description: string;
  goLink?: string;
  relevanceScore: number;
  lastUpdated: Date;
  applicableStages: string[];
  competitorRelevant?: string;
  personalityDelivery: {
    standard: string;
    jonny: string;
  };
}

export interface SalesContext {
  opportunityId?: string;
  dealStage?: string;
  industry?: string;
  competitors?: string[];
  customerSize?: string;
  painPoints?: string[];
  currentActivity?: 'prospecting' | 'demo' | 'proposal' | 'negotiation' | 'closing';
  aeId: string;
}

export interface GoLinkUsageMetrics {
  goLinkId: string;
  userId: string;
  accessedAt: Date;
  context: SalesContext;
  effectiveness?: 'helpful' | 'neutral' | 'not_helpful';
  feedback?: string;
}

export interface CreateGoLinkRequest {
  shortName: string;
  fullUrl: string;
  description: string;
  category: GoLink['category'];
  relevantContexts: string[];
  tags?: string[];
}

export interface UpdateGoLinkRequest {
  shortName?: string;
  fullUrl?: string;
  description?: string;
  category?: GoLink['category'];
  relevantContexts?: string[];
  tags?: string[];
  isActive?: boolean;
}

export interface GoLinkSearchOptions {
  query?: string;
  category?: GoLink['category'];
  context?: SalesContext;
  limit?: number;
  includeInactive?: boolean;
}

export interface GoLinkAnalytics {
  totalLinks: number;
  totalUsage: number;
  topPerformingLinks: Array<{
    goLink: GoLink;
    usageCount: number;
    effectivenessScore: number;
  }>;
  categoryBreakdown: Record<GoLink['category'], number>;
  contextualEffectiveness: Record<string, number>;
  userAdoption: {
    activeUsers: number;
    averageLinksPerUser: number;
    retentionRate: number;
  };
}

export type GoLinkCategory = GoLink['category'];
export type ResourceType = ResourceRecommendation['type'];