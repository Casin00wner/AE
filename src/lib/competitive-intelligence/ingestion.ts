/**
 * Content Ingestion System for Competitive Intelligence
 * Handles data collection from G2, Capterra, social media, and other sources
 */

import { SourceType, CompetitiveIntelligence } from './types';
import { competitiveIntelligenceService } from './service';

export interface IngestionConfig {
  sources: SourceConfig[];
  scheduledIngestion: boolean;
  ingestionInterval: number; // in minutes
  maxItemsPerSource: number;
}

export interface SourceConfig {
  type: SourceType;
  enabled: boolean;
  apiKey?: string;
  baseUrl?: string;
  searchTerms: string[];
  filters?: Record<string, any>;
}

export class ContentIngestionService {
  private config: IngestionConfig;
  private ingestionHistory: IngestionRecord[] = [];

  constructor(config: IngestionConfig) {
    this.config = config;
  }

  /**
   * Start scheduled ingestion process
   */
  async startScheduledIngestion(): Promise<void> {
    if (!this.config.scheduledIngestion) return;

    setInterval(async () => {
      await this.runFullIngestion();
    }, this.config.ingestionInterval * 60 * 1000);

    // Run initial ingestion
    await this.runFullIngestion();
  }

  /**
   * Run full ingestion from all enabled sources
   */
  async runFullIngestion(): Promise<IngestionResult> {
    const results: SourceIngestionResult[] = [];
    
    for (const sourceConfig of this.config.sources) {
      if (!sourceConfig.enabled) continue;
      
      try {
        const result = await this.ingestFromSource(sourceConfig);
        results.push(result);
      } catch (error) {
        console.error(`Ingestion failed for ${sourceConfig.type}:`, error);
        results.push({
          sourceType: sourceConfig.type,
          success: false,
          itemsIngested: 0,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const totalItems = results.reduce((sum, r) => sum + r.itemsIngested, 0);
    const successfulSources = results.filter(r => r.success).length;

    const ingestionResult: IngestionResult = {
      timestamp: new Date(),
      totalItemsIngested: totalItems,
      successfulSources,
      failedSources: results.length - successfulSources,
      sourceResults: results
    };

    this.ingestionHistory.push({
      id: this.generateId(),
      ...ingestionResult
    });

    return ingestionResult;
  }

  /**
   * Ingest content from a specific source
   */
  private async ingestFromSource(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    switch (sourceConfig.type) {
      case 'g2':
        return await this.ingestFromG2(sourceConfig);
      case 'capterra':
        return await this.ingestFromCapterra(sourceConfig);
      case 'trustradius':
        return await this.ingestFromTrustRadius(sourceConfig);
      case 'linkedin':
        return await this.ingestFromLinkedIn(sourceConfig);
      case 'twitter':
        return await this.ingestFromTwitter(sourceConfig);
      case 'reddit':
        return await this.ingestFromReddit(sourceConfig);
      default:
        throw new Error(`Unsupported source type: ${sourceConfig.type}`);
    }
  }

  /**
   * Ingest reviews and feedback from G2
   */
  private async ingestFromG2(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    // Mock implementation - in production, use G2 API
    const mockG2Data = [
      {
        title: "StackOne vs Direct Integration Complexity",
        content: "While StackOne simplifies many integrations, some developers prefer direct API control for Workday. The abstraction layer sometimes feels limiting when you need custom field mappings.",
        rating: 3.5,
        reviewer: "Senior Developer",
        company: "Enterprise Corp",
        date: new Date(),
        url: "https://g2.com/products/stackone/reviews"
      },
      {
        title: "Workday Authentication Challenges",
        content: "StackOne handles Workday's complex SOAP authentication well, but the initial setup still requires significant technical expertise. Documentation could be clearer on the 20+ step process.",
        rating: 4.0,
        reviewer: "Integration Specialist",
        company: "HR Tech Inc",
        date: new Date(),
        url: "https://g2.com/products/stackone/reviews"
      },
      {
        title: "Unified API Benefits for AI Agents",
        content: "Game-changer for our AI agent development. Without StackOne, our agents couldn't access real Workday data. Now they can pull employee info, documents, and take actions across our entire HR stack.",
        rating: 4.8,
        reviewer: "AI Product Manager",
        company: "Future Corp",
        date: new Date(),
        url: "https://g2.com/products/stackone/reviews"
      }
    ];

    const intelligence = await competitiveIntelligenceService.ingestIntelligence('g2', mockG2Data);

    return {
      sourceType: 'g2',
      success: true,
      itemsIngested: intelligence.length,
      lastIngestion: new Date()
    };
  }

  /**
   * Ingest reviews from Capterra
   */
  private async ingestFromCapterra(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    // Mock implementation - in production, use Capterra API
    const mockCapterraData = [
      {
        title: "Pricing Concerns vs Zapier",
        content: "StackOne is more expensive than Zapier for simple integrations, but the enterprise features and Workday support justify the cost for complex B2B scenarios.",
        rating: 4.2,
        reviewer: "IT Director",
        company: "Manufacturing Co",
        date: new Date(),
        url: "https://capterra.com/p/stackone/reviews"
      },
      {
        title: "Implementation Complexity",
        content: "Setup took longer than expected, especially for Workday integration. However, once configured, the unified API approach saves significant development time.",
        rating: 3.8,
        reviewer: "CTO",
        company: "Scale Corp",
        date: new Date(),
        url: "https://capterra.com/p/stackone/reviews"
      }
    ];

    const intelligence = await competitiveIntelligenceService.ingestIntelligence('capterra', mockCapterraData);

    return {
      sourceType: 'capterra',
      success: true,
      itemsIngested: intelligence.length,
      lastIngestion: new Date()
    };
  }

  /**
   * Ingest reviews from TrustRadius
   */
  private async ingestFromTrustRadius(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    // Mock implementation
    const mockTrustRadiusData = [
      {
        title: "StackOne vs MuleSoft Comparison",
        content: "MuleSoft offers more customization but StackOne's pre-built connectors for Workday and other HR systems are superior. For AI agent development, StackOne's unified approach wins.",
        rating: 4.5,
        reviewer: "Enterprise Architect",
        company: "Global Corp",
        date: new Date(),
        url: "https://trustradius.com/products/stackone/reviews"
      }
    ];

    const intelligence = await competitiveIntelligenceService.ingestIntelligence('trustradius', mockTrustRadiusData);

    return {
      sourceType: 'trustradius',
      success: true,
      itemsIngested: intelligence.length,
      lastIngestion: new Date()
    };
  }

  /**
   * Ingest discussions from LinkedIn
   */
  private async ingestFromLinkedIn(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    // Mock implementation - in production, use LinkedIn API
    const mockLinkedInData = [
      {
        title: "LinkedIn Discussion: Integration Platform Comparison",
        content: "Just evaluated StackOne vs building direct Workday integrations. The unified API approach is compelling for AI agents, but the learning curve is steep. Worth it for complex enterprise scenarios.",
        author: "Senior Developer",
        engagement: 45,
        date: new Date(),
        url: "https://linkedin.com/posts/discussion"
      },
      {
        title: "AI Agent Development Challenges",
        content: "Building context-aware AI agents without proper integrations is like building a car without wheels. StackOne provides the foundation, but you still need to understand your data architecture.",
        author: "AI Consultant",
        engagement: 78,
        date: new Date(),
        url: "https://linkedin.com/posts/ai-discussion"
      }
    ];

    const intelligence = await competitiveIntelligenceService.ingestIntelligence('linkedin', mockLinkedInData);

    return {
      sourceType: 'linkedin',
      success: true,
      itemsIngested: intelligence.length,
      lastIngestion: new Date()
    };
  }

  /**
   * Ingest tweets and discussions from Twitter
   */
  private async ingestFromTwitter(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    // Mock implementation - in production, use Twitter API
    const mockTwitterData = [
      {
        title: "Developer Tweet about Integration Complexity",
        content: "Spent 3 weeks on Workday SOAP integration. StackOne would have saved time but adds another dependency. Trade-offs everywhere in enterprise software.",
        author: "@dev_insights",
        retweets: 12,
        likes: 34,
        date: new Date(),
        url: "https://twitter.com/dev_insights/status/123"
      }
    ];

    const intelligence = await competitiveIntelligenceService.ingestIntelligence('twitter', mockTwitterData);

    return {
      sourceType: 'twitter',
      success: true,
      itemsIngested: intelligence.length,
      lastIngestion: new Date()
    };
  }

  /**
   * Ingest discussions from Reddit
   */
  private async ingestFromReddit(sourceConfig: SourceConfig): Promise<SourceIngestionResult> {
    // Mock implementation - in production, use Reddit API
    const mockRedditData = [
      {
        title: "r/webdev: Integration Platform Discussion",
        content: "Anyone used StackOne for Workday integrations? Considering it vs building custom. The unified API sounds good but worried about vendor lock-in and customization limits.",
        subreddit: "webdev",
        upvotes: 23,
        comments: 15,
        date: new Date(),
        url: "https://reddit.com/r/webdev/comments/integration-discussion"
      }
    ];

    const intelligence = await competitiveIntelligenceService.ingestIntelligence('reddit', mockRedditData);

    return {
      sourceType: 'reddit',
      success: true,
      itemsIngested: intelligence.length,
      lastIngestion: new Date()
    };
  }

  /**
   * Get ingestion history
   */
  getIngestionHistory(): IngestionRecord[] {
    return this.ingestionHistory.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  /**
   * Get ingestion statistics
   */
  getIngestionStats(): IngestionStats {
    const totalIngestions = this.ingestionHistory.length;
    const totalItems = this.ingestionHistory.reduce((sum, record) => sum + record.totalItemsIngested, 0);
    const averageItemsPerIngestion = totalIngestions > 0 ? totalItems / totalIngestions : 0;
    
    const sourceStats: Record<SourceType, number> = {} as Record<SourceType, number>;
    this.ingestionHistory.forEach(record => {
      record.sourceResults.forEach(result => {
        sourceStats[result.sourceType] = (sourceStats[result.sourceType] || 0) + result.itemsIngested;
      });
    });

    return {
      totalIngestions,
      totalItemsIngested: totalItems,
      averageItemsPerIngestion,
      sourceBreakdown: sourceStats,
      lastIngestion: this.ingestionHistory.length > 0 ? this.ingestionHistory[0].timestamp : null
    };
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

// Types for ingestion results
export interface IngestionResult {
  timestamp: Date;
  totalItemsIngested: number;
  successfulSources: number;
  failedSources: number;
  sourceResults: SourceIngestionResult[];
}

export interface IngestionRecord extends IngestionResult {
  id: string;
}

export interface SourceIngestionResult {
  sourceType: SourceType;
  success: boolean;
  itemsIngested: number;
  lastIngestion?: Date;
  error?: string;
}

export interface IngestionStats {
  totalIngestions: number;
  totalItemsIngested: number;
  averageItemsPerIngestion: number;
  sourceBreakdown: Record<SourceType, number>;
  lastIngestion: Date | null;
}

// Default configuration for StackOne
export const defaultIngestionConfig: IngestionConfig = {
  sources: [
    {
      type: 'g2',
      enabled: true,
      searchTerms: ['stackone', 'unified api', 'workday integration', 'integration platform'],
      filters: { category: 'integration', minRating: 1 }
    },
    {
      type: 'capterra',
      enabled: true,
      searchTerms: ['stackone', 'api integration', 'workday connector'],
      filters: { category: 'integration-software' }
    },
    {
      type: 'trustradius',
      enabled: true,
      searchTerms: ['stackone', 'integration platform', 'unified api'],
      filters: { verified: true }
    },
    {
      type: 'linkedin',
      enabled: true,
      searchTerms: ['stackone', 'workday integration', 'unified api', 'ai agents'],
      filters: { engagement: 'high' }
    },
    {
      type: 'twitter',
      enabled: true,
      searchTerms: ['#stackone', '#workdayintegration', '#unifiedapi', '#aiagents'],
      filters: { minEngagement: 5 }
    },
    {
      type: 'reddit',
      enabled: true,
      searchTerms: ['stackone', 'workday api', 'integration platform'],
      filters: { subreddits: ['webdev', 'programming', 'entrepreneur'] }
    }
  ],
  scheduledIngestion: true,
  ingestionInterval: 60, // 1 hour
  maxItemsPerSource: 50
};