/**
 * StackOne Competitive Intelligence Service ("Haterade")
 * Provides unfiltered market feedback and competitive intelligence
 */

import {
  CompetitiveIntelligence,
  MarketFeedback,
  CompetitorProfile,
  HateradeDelivery,
  SalesContext,
  TrendAnalysis,
  StackOneIntelligence,
  IntelligenceCategory,
  SourceType,
  HateradeVisuals,
  ConsumptionMetrics
} from './types';

export class CompetitiveIntelligenceService {
  private intelligence: CompetitiveIntelligence[] = [];
  private marketFeedback: MarketFeedback[] = [];
  private competitors: CompetitorProfile[] = [];
  private deliveries: HateradeDelivery[] = [];

  /**
   * Get competitive intelligence based on sales context
   */
  async getContextualIntelligence(
    context: SalesContext,
    personalityType: 'standard' | 'jonny_sales' = 'standard'
  ): Promise<CompetitiveIntelligence[]> {
    let relevantIntelligence = this.intelligence.filter(intel => {
      // Filter by competitors in the deal
      if (context.competitors && context.competitors.length > 0) {
        const hasRelevantCompetitor = intel.competitors.some(comp => 
          context.competitors!.includes(comp)
        );
        if (hasRelevantCompetitor) return true;
      }

      // Filter by industry
      if (context.industry) {
        const industryRelevant = intel.tags.includes(context.industry.toLowerCase());
        if (industryRelevant) return true;
      }

      // Filter by current challenge
      if (context.currentChallenge) {
        const challengeRelevant = intel.content.toLowerCase()
          .includes(context.currentChallenge.toLowerCase());
        if (challengeRelevant) return true;
      }

      return false;
    });

    // If no context-specific intelligence, return general StackOne intelligence
    if (relevantIntelligence.length === 0) {
      relevantIntelligence = this.intelligence.filter(intel => intel.stackOneSpecific);
    }

    // Sort by severity and recency
    relevantIntelligence.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
      if (severityDiff !== 0) return severityDiff;
      
      return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
    });

    return relevantIntelligence.slice(0, 10); // Return top 10 most relevant
  }

  /**
   * Create a Haterade delivery with personality-specific messaging
   */
  async createHateradeDelivery(
    userId: string,
    context: SalesContext,
    personalityType: 'standard' | 'jonny_sales' = 'standard'
  ): Promise<HateradeDelivery> {
    const intelligence = await this.getContextualIntelligence(context, personalityType);
    const intelligenceIds = intelligence.map(intel => intel.id);

    const deliveryMessage = this.generatePersonalityMessage(intelligence, personalityType, context);
    const visuals = this.generateHateradeVisuals(intelligence, personalityType);

    const delivery: HateradeDelivery = {
      id: this.generateId(),
      userId,
      competitiveIntelligenceIds: intelligenceIds,
      context,
      personalityType,
      deliveryMessage,
      visualElements: visuals,
      consumptionMetrics: {
        viewCount: 0,
        timeSpent: 0,
        actionsTaken: [],
      },
      dateDelivered: new Date()
    };

    this.deliveries.push(delivery);
    return delivery;
  }

  /**
   * Generate personality-specific Haterade message
   */
  private generatePersonalityMessage(
    intelligence: CompetitiveIntelligence[],
    personalityType: 'standard' | 'jonny_sales',
    context: SalesContext
  ): string {
    if (personalityType === 'jonny_sales') {
      return this.generateJonnyHateradeMessage(intelligence, context);
    } else {
      return this.generateStandardHateradeMessage(intelligence, context);
    }
  }

  private generateJonnyHateradeMessage(
    intelligence: CompetitiveIntelligence[],
    context: SalesContext
  ): string {
    const criticalIssues = intelligence.filter(intel => intel.severity === 'critical');
    const negativeCount = intelligence.filter(intel => intel.sentiment === 'negative').length;
    const positiveCount = intelligence.filter(intel => intel.sentiment === 'positive').length;

    let message = "Time for some Haterade, kid. Here's what they're really saying about us - the good, the bad, and the ugly. Drink it up and get stronger. Better to know the truth than get blindsided in a deal.\n\n";

    if (criticalIssues.length > 0) {
      message += "🚨 **Critical Issues to Address:**\n";
      criticalIssues.forEach(issue => {
        message += `• ${issue.title}: ${issue.content.substring(0, 150)}...\n`;
        if (issue.mitigationStrategy) {
          message += `  💡 Counter-strategy: ${issue.mitigationStrategy}\n`;
        }
      });
      message += "\n";
    }

    message += `**The Reality Check:** ${negativeCount} concerns vs ${positiveCount} strengths in your current context.\n\n`;

    if (context.competitors && context.competitors.length > 0) {
      message += `**Competitor Intel for ${context.competitors.join(', ')}:**\n`;
      const competitorIntel = intelligence.filter(intel => 
        intel.competitors.some(comp => context.competitors!.includes(comp))
      );
      competitorIntel.slice(0, 3).forEach(intel => {
        message += `• ${intel.title}\n`;
      });
      message += "\n";
    }

    message += "Look, every product has warts. The difference between winners and losers is knowing your warts better than the competition knows theirs. SW SW SW - Some will love us, some won't, so what! Use this intel to get ahead of objections and position our strengths where they matter most.\n\n";
    message += "Remember: Better to be a smart ass than a dumb ass. Know the criticism, own the conversation.";

    return message;
  }

  private generateStandardHateradeMessage(
    intelligence: CompetitiveIntelligence[],
    context: SalesContext
  ): string {
    let message = "Here's your Haterade briefing for this competitive situation. This unfiltered market intelligence will help you prepare for potential objections and position effectively.\n\n";

    const categorizedIntel = this.categorizeIntelligence(intelligence);

    Object.entries(categorizedIntel).forEach(([category, items]) => {
      if (items.length > 0) {
        message += `**${this.formatCategoryName(category)}:**\n`;
        items.slice(0, 2).forEach(item => {
          message += `• ${item.title}\n`;
          if (item.mitigationStrategy) {
            message += `  Mitigation: ${item.mitigationStrategy}\n`;
          }
        });
        message += "\n";
      }
    });

    if (context.competitors && context.competitors.length > 0) {
      message += `**Competitive Context for ${context.competitors.join(', ')}:**\n`;
      const competitorIntel = intelligence.filter(intel => 
        intel.competitors.some(comp => context.competitors!.includes(comp))
      );
      competitorIntel.slice(0, 3).forEach(intel => {
        message += `• ${intel.content.substring(0, 100)}...\n`;
      });
      message += "\n";
    }

    message += "Use this intelligence to proactively address concerns and demonstrate our understanding of market realities. This positions you as a trusted advisor who acknowledges challenges while highlighting our competitive advantages.";

    return message;
  }

  /**
   * Generate Haterade visual elements
   */
  private generateHateradeVisuals(
    intelligence: CompetitiveIntelligence[],
    personalityType: 'standard' | 'jonny_sales'
  ): HateradeVisuals {
    const criticalCount = intelligence.filter(intel => intel.severity === 'critical').length;
    const highCount = intelligence.filter(intel => intel.severity === 'high').length;

    let colorScheme: 'standard' | 'warning' | 'critical' = 'standard';
    if (criticalCount > 0) colorScheme = 'critical';
    else if (highCount > 2) colorScheme = 'warning';

    const motivationalMessage = personalityType === 'jonny_sales' 
      ? "Drink the criticism to get stronger 💪"
      : "Knowledge is power in competitive situations";

    return {
      bottleIcon: "🍼", // Haterade bottle icon
      brandingElements: ["HATERADE", "Don't believe the haters, but listen to what they're saying"],
      colorScheme,
      motivationalMessage
    };
  }

  /**
   * Ingest competitive intelligence from various sources
   */
  async ingestIntelligence(
    sourceType: SourceType,
    rawData: any[]
  ): Promise<CompetitiveIntelligence[]> {
    const processedIntelligence: CompetitiveIntelligence[] = [];

    for (const data of rawData) {
      const intelligence = await this.processRawIntelligence(data, sourceType);
      if (intelligence) {
        processedIntelligence.push(intelligence);
        this.intelligence.push(intelligence);
      }
    }

    return processedIntelligence;
  }

  /**
   * Process raw intelligence data from different sources
   */
  private async processRawIntelligence(
    rawData: any,
    sourceType: SourceType
  ): Promise<CompetitiveIntelligence | null> {
    try {
      const sentiment = await this.analyzeSentiment(rawData.content || rawData.text || '');
      const category = this.categorizeContent(rawData.content || rawData.text || '');
      
      return {
        id: this.generateId(),
        title: rawData.title || this.generateTitle(rawData.content),
        content: rawData.content || rawData.text || '',
        source: {
          type: sourceType,
          name: rawData.sourceName || sourceType,
          url: rawData.url,
          credibility: this.assessSourceCredibility(sourceType),
          lastScraped: new Date()
        },
        category,
        sentiment,
        severity: this.assessSeverity(rawData.content, sentiment),
        competitors: this.extractCompetitors(rawData.content || ''),
        tags: this.extractTags(rawData.content || ''),
        dateCollected: new Date(rawData.date || Date.now()),
        lastUpdated: new Date(),
        isVerified: false,
        relatedTerms: this.extractRelatedTerms(rawData.content || ''),
        stackOneSpecific: this.isStackOneSpecific(rawData.content || '')
      };
    } catch (error) {
      console.error('Error processing raw intelligence:', error);
      return null;
    }
  }

  /**
   * Analyze sentiment of content
   */
  private async analyzeSentiment(content: string): Promise<'positive' | 'negative' | 'neutral'> {
    // Simple sentiment analysis - in production, use a proper NLP service
    const positiveWords = ['good', 'great', 'excellent', 'love', 'amazing', 'perfect', 'easy', 'fast'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'slow', 'difficult', 'complex', 'confusing'];
    
    const lowerContent = content.toLowerCase();
    const positiveCount = positiveWords.filter(word => lowerContent.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerContent.includes(word)).length;
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  /**
   * Categorize content into intelligence categories
   */
  private categorizeContent(content: string): IntelligenceCategory {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('price') || lowerContent.includes('cost') || lowerContent.includes('expensive')) {
      return 'pricing_concerns';
    }
    if (lowerContent.includes('integration') || lowerContent.includes('api') || lowerContent.includes('connect')) {
      return 'integration_complexity';
    }
    if (lowerContent.includes('support') || lowerContent.includes('help') || lowerContent.includes('service')) {
      return 'support_issues';
    }
    if (lowerContent.includes('feature') || lowerContent.includes('functionality') || lowerContent.includes('missing')) {
      return 'feature_gaps';
    }
    if (lowerContent.includes('security') || lowerContent.includes('auth') || lowerContent.includes('permission')) {
      return 'security_concerns';
    }
    if (lowerContent.includes('performance') || lowerContent.includes('slow') || lowerContent.includes('speed')) {
      return 'performance_issues';
    }
    
    return 'market_positioning';
  }

  /**
   * Assess severity of intelligence
   */
  private assessSeverity(
    content: string, 
    sentiment: 'positive' | 'negative' | 'neutral'
  ): 'low' | 'medium' | 'high' | 'critical' {
    if (sentiment === 'positive') return 'low';
    
    const lowerContent = content.toLowerCase();
    const criticalWords = ['critical', 'major', 'serious', 'urgent', 'blocker'];
    const highWords = ['important', 'significant', 'concerning', 'issue'];
    
    if (criticalWords.some(word => lowerContent.includes(word))) return 'critical';
    if (highWords.some(word => lowerContent.includes(word))) return 'high';
    if (sentiment === 'negative') return 'medium';
    
    return 'low';
  }

  /**
   * Extract competitor mentions from content
   */
  private extractCompetitors(content: string): string[] {
    const competitors = ['zapier', 'mulesoft', 'workato', 'tray', 'integromat', 'make', 'n8n'];
    const lowerContent = content.toLowerCase();
    
    return competitors.filter(competitor => lowerContent.includes(competitor));
  }

  /**
   * Extract relevant tags from content
   */
  private extractTags(content: string): string[] {
    const tags: string[] = [];
    const lowerContent = content.toLowerCase();
    
    // Industry tags
    const industries = ['fintech', 'healthcare', 'retail', 'manufacturing', 'saas'];
    industries.forEach(industry => {
      if (lowerContent.includes(industry)) tags.push(industry);
    });
    
    // Technology tags
    const technologies = ['workday', 'salesforce', 'hubspot', 'slack', 'microsoft', 'google'];
    technologies.forEach(tech => {
      if (lowerContent.includes(tech)) tags.push(tech);
    });
    
    return tags;
  }

  /**
   * Extract related glossary terms
   */
  private extractRelatedTerms(content: string): string[] {
    const terms = ['unified api', 'integration', 'webhook', 'oauth', 'rest api', 'soap', 'authentication'];
    const lowerContent = content.toLowerCase();
    
    return terms.filter(term => lowerContent.includes(term));
  }

  /**
   * Check if content is StackOne-specific
   */
  private isStackOneSpecific(content: string): boolean {
    const stackOneIndicators = ['stackone', 'stack one', 'unified api', 'workday integration'];
    const lowerContent = content.toLowerCase();
    
    return stackOneIndicators.some(indicator => lowerContent.includes(indicator));
  }

  /**
   * Assess source credibility
   */
  private assessSourceCredibility(sourceType: SourceType): 'low' | 'medium' | 'high' {
    const highCredibility: SourceType[] = ['gartner_peer_insights', 'analyst_report', 'win_loss_interview'];
    const mediumCredibility: SourceType[] = ['g2', 'capterra', 'trustradius', 'sales_call'];
    
    if (highCredibility.includes(sourceType)) return 'high';
    if (mediumCredibility.includes(sourceType)) return 'medium';
    return 'low';
  }

  /**
   * Generate trend analysis
   */
  async generateTrendAnalysis(timeframe: string = '30d'): Promise<TrendAnalysis> {
    // Implementation would analyze intelligence over time
    // For now, return a mock analysis
    return {
      id: this.generateId(),
      topic: 'StackOne Market Perception',
      timeframe,
      sentimentTrend: [],
      volumeTrend: [],
      keyInsights: [
        'Integration complexity remains top concern',
        'Workday authentication challenges frequently mentioned',
        'Positive feedback on unified API approach increasing'
      ],
      actionableRecommendations: [
        'Create more Workday-specific documentation',
        'Develop authentication troubleshooting guide',
        'Highlight unified API benefits in competitive situations'
      ],
      competitorImpact: [],
      lastAnalyzed: new Date()
    };
  }

  /**
   * Track Haterade consumption metrics
   */
  async trackConsumption(
    deliveryId: string,
    action: string,
    timeSpent?: number,
    effectivenessRating?: number
  ): Promise<void> {
    const delivery = this.deliveries.find(d => d.id === deliveryId);
    if (!delivery) return;

    delivery.consumptionMetrics.viewCount++;
    if (timeSpent) delivery.consumptionMetrics.timeSpent += timeSpent;
    if (!delivery.consumptionMetrics.actionsTaken.includes(action)) {
      delivery.consumptionMetrics.actionsTaken.push(action);
    }
    if (effectivenessRating) {
      delivery.consumptionMetrics.effectivenessRating = effectivenessRating;
    }
  }

  // Helper methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private generateTitle(content: string): string {
    return content.substring(0, 50) + (content.length > 50 ? '...' : '');
  }

  private categorizeIntelligence(intelligence: CompetitiveIntelligence[]): Record<string, CompetitiveIntelligence[]> {
    const categorized: Record<string, CompetitiveIntelligence[]> = {};
    
    intelligence.forEach(intel => {
      if (!categorized[intel.category]) {
        categorized[intel.category] = [];
      }
      categorized[intel.category].push(intel);
    });
    
    return categorized;
  }

  private formatCategoryName(category: string): string {
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }
}

export const competitiveIntelligenceService = new CompetitiveIntelligenceService();