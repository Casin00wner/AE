/**
 * GoLinks Service
 * 
 * Core service for managing GoLinks integration, providing dynamic link creation,
 * contextual resource recommendations, and usage tracking.
 */

import { 
  GoLink, 
  ResourceRecommendation, 
  SalesContext, 
  GoLinkUsageMetrics,
  CreateGoLinkRequest,
  UpdateGoLinkRequest,
  GoLinkSearchOptions,
  GoLinkAnalytics
} from './types';

export class GoLinksService {
  private goLinks: Map<string, GoLink> = new Map();
  private usageMetrics: GoLinkUsageMetrics[] = [];
  private resourceRecommendations: ResourceRecommendation[] = [];

  constructor() {
    this.initializeSampleData();
  }

  /**
   * Create a new GoLink
   */
  async createGoLink(request: CreateGoLinkRequest, createdBy: string): Promise<GoLink> {
    // Validate shortName format
    if (!this.isValidShortName(request.shortName)) {
      throw new Error('Invalid shortName format. Must be alphanumeric with hyphens/underscores only.');
    }

    // Check for duplicates
    if (this.goLinks.has(request.shortName)) {
      throw new Error(`GoLink with shortName "${request.shortName}" already exists.`);
    }

    const goLink: GoLink = {
      id: this.generateId(),
      shortName: request.shortName,
      fullUrl: request.fullUrl,
      description: request.description,
      category: request.category,
      relevantContexts: request.relevantContexts,
      usageCount: 0,
      createdBy,
      createdAt: new Date(),
      lastAccessed: new Date(),
      isActive: true,
      tags: request.tags || []
    };

    this.goLinks.set(goLink.shortName, goLink);
    return goLink;
  }

  /**
   * Update an existing GoLink
   */
  async updateGoLink(shortName: string, updates: UpdateGoLinkRequest): Promise<GoLink> {
    const goLink = this.goLinks.get(shortName);
    if (!goLink) {
      throw new Error(`GoLink "${shortName}" not found.`);
    }

    // If updating shortName, handle the key change
    if (updates.shortName && updates.shortName !== shortName) {
      if (!this.isValidShortName(updates.shortName)) {
        throw new Error('Invalid shortName format.');
      }
      if (this.goLinks.has(updates.shortName)) {
        throw new Error(`GoLink with shortName "${updates.shortName}" already exists.`);
      }
      
      this.goLinks.delete(shortName);
      goLink.shortName = updates.shortName;
      this.goLinks.set(updates.shortName, goLink);
    }

    // Apply other updates
    Object.assign(goLink, updates);
    
    return goLink;
  }

  /**
   * Get a GoLink by shortName
   */
  async getGoLink(shortName: string): Promise<GoLink | null> {
    return this.goLinks.get(shortName) || null;
  }

  /**
   * Search GoLinks with various filters
   */
  async searchGoLinks(options: GoLinkSearchOptions = {}): Promise<GoLink[]> {
    let results = Array.from(this.goLinks.values());

    // Filter by active status
    if (!options.includeInactive) {
      results = results.filter(link => link.isActive);
    }

    // Filter by category
    if (options.category) {
      results = results.filter(link => link.category === options.category);
    }

    // Filter by query (search in name, description, tags)
    if (options.query) {
      const query = options.query.toLowerCase();
      results = results.filter(link => 
        link.shortName.toLowerCase().includes(query) ||
        link.description.toLowerCase().includes(query) ||
        link.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Filter by context relevance
    if (options.context) {
      results = this.filterByContext(results, options.context);
    }

    // Sort by relevance and usage
    results.sort((a, b) => {
      if (options.context) {
        const aRelevance = this.calculateContextRelevance(a, options.context);
        const bRelevance = this.calculateContextRelevance(b, options.context);
        if (aRelevance !== bRelevance) {
          return bRelevance - aRelevance;
        }
      }
      return b.usageCount - a.usageCount;
    });

    // Apply limit
    if (options.limit) {
      results = results.slice(0, options.limit);
    }

    return results;
  }

  /**
   * Get contextual resource recommendations
   */
  async getContextualRecommendations(context: SalesContext): Promise<ResourceRecommendation[]> {
    let recommendations = [...this.resourceRecommendations];

    // Filter by applicable stages
    if (context.dealStage) {
      recommendations = recommendations.filter(rec => 
        rec.applicableStages.includes(context.dealStage!) ||
        rec.applicableStages.includes('all')
      );
    }

    // Filter by competitor relevance
    if (context.competitors && context.competitors.length > 0) {
      recommendations = recommendations.filter(rec => 
        !rec.competitorRelevant || 
        context.competitors!.some(comp => rec.competitorRelevant === comp)
      );
    }

    // Calculate relevance scores
    recommendations.forEach(rec => {
      rec.relevanceScore = this.calculateRecommendationRelevance(rec, context);
    });

    // Sort by relevance score
    recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return recommendations.slice(0, 10); // Return top 10 recommendations
  }

  /**
   * Track GoLink usage
   */
  async trackUsage(shortName: string, userId: string, context: SalesContext): Promise<void> {
    const goLink = this.goLinks.get(shortName);
    if (!goLink) {
      throw new Error(`GoLink "${shortName}" not found.`);
    }

    // Update usage count and last accessed
    goLink.usageCount++;
    goLink.lastAccessed = new Date();

    // Record usage metrics
    const metrics: GoLinkUsageMetrics = {
      goLinkId: goLink.id,
      userId,
      accessedAt: new Date(),
      context
    };

    this.usageMetrics.push(metrics);
  }

  /**
   * Record effectiveness feedback
   */
  async recordFeedback(
    shortName: string, 
    userId: string, 
    effectiveness: 'helpful' | 'neutral' | 'not_helpful',
    feedback?: string
  ): Promise<void> {
    const goLink = this.goLinks.get(shortName);
    if (!goLink) {
      throw new Error(`GoLink "${shortName}" not found.`);
    }

    // Find the most recent usage metric for this user and link
    const recentMetric = this.usageMetrics
      .filter(m => m.goLinkId === goLink.id && m.userId === userId)
      .sort((a, b) => b.accessedAt.getTime() - a.accessedAt.getTime())[0];

    if (recentMetric) {
      recentMetric.effectiveness = effectiveness;
      recentMetric.feedback = feedback;
    }
  }

  /**
   * Get analytics and usage statistics
   */
  async getAnalytics(): Promise<GoLinkAnalytics> {
    const activeLinks = Array.from(this.goLinks.values()).filter(link => link.isActive);
    const totalUsage = activeLinks.reduce((sum, link) => sum + link.usageCount, 0);

    // Calculate top performing links
    const topPerformingLinks = activeLinks
      .map(goLink => ({
        goLink,
        usageCount: goLink.usageCount,
        effectivenessScore: this.calculateEffectivenessScore(goLink.id)
      }))
      .sort((a, b) => b.effectivenessScore - a.effectivenessScore)
      .slice(0, 10);

    // Category breakdown
    const categoryBreakdown = activeLinks.reduce((acc, link) => {
      acc[link.category] = (acc[link.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // User adoption metrics
    const uniqueUsers = new Set(this.usageMetrics.map(m => m.userId));
    const averageLinksPerUser = uniqueUsers.size > 0 ? totalUsage / uniqueUsers.size : 0;

    return {
      totalLinks: activeLinks.length,
      totalUsage,
      topPerformingLinks,
      categoryBreakdown: categoryBreakdown as Record<GoLink['category'], number>,
      contextualEffectiveness: this.calculateContextualEffectiveness(),
      userAdoption: {
        activeUsers: uniqueUsers.size,
        averageLinksPerUser,
        retentionRate: this.calculateRetentionRate()
      }
    };
  }

  /**
   * Delete a GoLink (soft delete by setting inactive)
   */
  async deleteGoLink(shortName: string): Promise<boolean> {
    const goLink = this.goLinks.get(shortName);
    if (!goLink) {
      return false;
    }

    goLink.isActive = false;
    return true;
  }

  // Private helper methods

  private isValidShortName(shortName: string): boolean {
    return /^[a-zA-Z0-9_-]+$/.test(shortName) && shortName.length >= 2 && shortName.length <= 50;
  }

  private generateId(): string {
    return `golink_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private filterByContext(links: GoLink[], context: SalesContext): GoLink[] {
    return links.filter(link => {
      // Check if any relevant contexts match the current context
      return link.relevantContexts.some(relevantContext => {
        if (context.dealStage && relevantContext.includes(context.dealStage)) return true;
        if (context.industry && relevantContext.includes(context.industry)) return true;
        if (context.currentActivity && relevantContext.includes(context.currentActivity)) return true;
        if (context.competitors?.some(comp => relevantContext.includes(comp))) return true;
        return relevantContext === 'all';
      });
    });
  }

  private calculateContextRelevance(link: GoLink, context: SalesContext): number {
    let relevance = 0;

    // Base relevance from usage count
    relevance += Math.min(link.usageCount / 10, 5);

    // Context-specific relevance
    link.relevantContexts.forEach(relevantContext => {
      if (context.dealStage && relevantContext.includes(context.dealStage)) relevance += 3;
      if (context.industry && relevantContext.includes(context.industry)) relevance += 2;
      if (context.currentActivity && relevantContext.includes(context.currentActivity)) relevance += 2;
      if (context.competitors?.some(comp => relevantContext.includes(comp))) relevance += 4;
      if (relevantContext === 'all') relevance += 1;
    });

    return relevance;
  }

  private calculateRecommendationRelevance(rec: ResourceRecommendation, context: SalesContext): number {
    let relevance = rec.relevanceScore || 0;

    // Boost relevance for applicable stages
    if (context.dealStage && rec.applicableStages.includes(context.dealStage)) {
      relevance += 3;
    }

    // Boost relevance for competitor-specific content
    if (context.competitors && rec.competitorRelevant) {
      if (context.competitors.includes(rec.competitorRelevant)) {
        relevance += 5;
      }
    }

    // Boost relevance for recent content
    const daysSinceUpdate = (Date.now() - rec.lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceUpdate < 30) {
      relevance += 2;
    }

    return relevance;
  }

  private calculateEffectivenessScore(goLinkId: string): number {
    const linkMetrics = this.usageMetrics.filter(m => m.goLinkId === goLinkId);
    if (linkMetrics.length === 0) return 0;

    const effectivenessScores = linkMetrics
      .filter(m => m.effectiveness)
      .map(m => {
        switch (m.effectiveness) {
          case 'helpful': return 1;
          case 'neutral': return 0.5;
          case 'not_helpful': return 0;
          default: return 0.5;
        }
      });

    if (effectivenessScores.length === 0) return 0.5;

    return effectivenessScores.reduce((sum, score) => sum + score, 0) / effectivenessScores.length;
  }

  private calculateContextualEffectiveness(): Record<string, number> {
    const contextEffectiveness: Record<string, number> = {};

    this.usageMetrics.forEach(metric => {
      if (metric.effectiveness && metric.context.dealStage) {
        const context = metric.context.dealStage;
        if (!contextEffectiveness[context]) {
          contextEffectiveness[context] = 0;
        }
        
        const score = metric.effectiveness === 'helpful' ? 1 : 
                     metric.effectiveness === 'neutral' ? 0.5 : 0;
        contextEffectiveness[context] += score;
      }
    });

    return contextEffectiveness;
  }

  private calculateRetentionRate(): number {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentUsers = new Set(
      this.usageMetrics
        .filter(m => m.accessedAt > thirtyDaysAgo)
        .map(m => m.userId)
    );
    
    const totalUsers = new Set(this.usageMetrics.map(m => m.userId));
    
    return totalUsers.size > 0 ? recentUsers.size / totalUsers.size : 0;
  }

  private initializeSampleData(): void {
    // Sample GoLinks for StackOne
    const sampleGoLinks: Array<Omit<GoLink, 'id' | 'createdAt' | 'lastAccessed'>> = [
      {
        shortName: 'workday-battle-card',
        fullUrl: 'https://internal.stackone.com/battle-cards/workday',
        description: 'Comprehensive battle card for competing against direct Workday integrations',
        category: 'competitive',
        relevantContexts: ['workday', 'hris', 'demo', 'proposal'],
        usageCount: 45,
        createdBy: 'sales-enablement',
        isActive: true,
        tags: ['workday', 'hris', 'competitive', 'integration']
      },
      {
        shortName: 'zapier-comparison',
        fullUrl: 'https://internal.stackone.com/competitive/zapier-vs-stackone',
        description: 'Detailed comparison showing StackOne advantages over Zapier for enterprise',
        category: 'competitive',
        relevantContexts: ['zapier', 'automation', 'enterprise', 'demo'],
        usageCount: 32,
        createdBy: 'product-marketing',
        isActive: true,
        tags: ['zapier', 'competitive', 'automation', 'enterprise']
      },
      {
        shortName: 'api-security-guide',
        fullUrl: 'https://docs.stackone.com/security/enterprise-auth',
        description: 'Technical guide for enterprise API security and authentication',
        category: 'technical',
        relevantContexts: ['security', 'technical', 'enterprise', 'demo'],
        usageCount: 28,
        createdBy: 'engineering',
        isActive: true,
        tags: ['security', 'api', 'authentication', 'technical']
      },
      {
        shortName: 'demo-script-hris',
        fullUrl: 'https://internal.stackone.com/demos/hris-demo-script',
        description: 'Standard demo script for HRIS integrations and Workday use cases',
        category: 'template',
        relevantContexts: ['demo', 'hris', 'workday', 'prospecting'],
        usageCount: 67,
        createdBy: 'sales-enablement',
        isActive: true,
        tags: ['demo', 'hris', 'script', 'workday']
      },
      {
        shortName: 'roi-calculator',
        fullUrl: 'https://tools.stackone.com/roi-calculator',
        description: 'Interactive ROI calculator for integration cost savings',
        category: 'template',
        relevantContexts: ['proposal', 'negotiation', 'enterprise', 'all'],
        usageCount: 89,
        createdBy: 'sales-ops',
        isActive: true,
        tags: ['roi', 'calculator', 'proposal', 'savings']
      }
    ];

    sampleGoLinks.forEach(linkData => {
      const goLink: GoLink = {
        ...linkData,
        id: this.generateId(),
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        lastAccessed: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      };
      this.goLinks.set(goLink.shortName, goLink);
    });

    // Sample resource recommendations
    this.resourceRecommendations = [
      {
        type: 'battle_card',
        title: 'Workday Integration Objection Handling',
        description: 'Proven responses to "Why not integrate directly with Workday?"',
        goLink: 'workday-battle-card',
        relevanceScore: 8,
        lastUpdated: new Date(),
        applicableStages: ['demo', 'proposal', 'negotiation'],
        competitorRelevant: 'workday',
        personalityDelivery: {
          standard: 'Here\'s our comprehensive guide for handling Workday integration objections with proven talking points.',
          jonny: 'Look, everyone thinks they can just build their own Workday integration. Here\'s why that\'s a $200K mistake waiting to happen.'
        }
      },
      {
        type: 'case_study',
        title: 'Enterprise Customer Success: 80% Faster Integration',
        description: 'How a Fortune 500 company reduced integration time from 6 months to 6 weeks',
        goLink: 'enterprise-case-study',
        relevanceScore: 9,
        lastUpdated: new Date(),
        applicableStages: ['demo', 'proposal'],
        personalityDelivery: {
          standard: 'This case study demonstrates concrete results from a similar enterprise implementation.',
          jonny: 'Here\'s a real customer who went from 6 months of integration hell to 6 weeks of smooth sailing. Numbers don\'t lie.'
        }
      },
      {
        type: 'technical_doc',
        title: 'API Security Architecture Overview',
        description: 'Technical deep-dive into StackOne\'s enterprise security model',
        goLink: 'api-security-guide',
        relevanceScore: 7,
        lastUpdated: new Date(),
        applicableStages: ['technical_evaluation', 'demo'],
        personalityDelivery: {
          standard: 'Our security architecture documentation addresses enterprise compliance requirements.',
          jonny: 'When they start asking about security, you better have the goods. This doc has everything their CISO needs to hear.'
        }
      }
    ];
  }
}

// Export singleton instance
export const goLinksService = new GoLinksService();