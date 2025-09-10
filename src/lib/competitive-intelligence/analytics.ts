/**
 * Sentiment Analysis and Trend Detection for Competitive Intelligence
 * Analyzes market perception and identifies trends over time
 */

import {
  CompetitiveIntelligence,
  TrendAnalysis,
  SentimentTrend,
  VolumeTrend,
  CompetitorImpact,
  SourceType,
  IntelligenceCategory
} from './types';

export interface SentimentAnalysisResult {
  overall: SentimentScore;
  byCategory: Record<IntelligenceCategory, SentimentScore>;
  byCompetitor: Record<string, SentimentScore>;
  bySource: Record<SourceType, SentimentScore>;
  timeframe: string;
  analysisDate: Date;
}

export interface SentimentScore {
  positive: number;
  negative: number;
  neutral: number;
  overallScore: number; // -1 to 1 scale
  confidence: number; // 0 to 1 scale
  totalMentions: number;
}

export interface TrendDetectionResult {
  trendingTopics: TrendingTopic[];
  emergingConcerns: EmergingConcern[];
  improvingAreas: ImprovingArea[];
  competitorMovements: CompetitorMovement[];
  analysisDate: Date;
}

export interface TrendingTopic {
  topic: string;
  mentionCount: number;
  growthRate: number; // percentage change
  sentiment: SentimentScore;
  keyPhrases: string[];
  timeframe: string;
}

export interface EmergingConcern {
  concern: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  firstDetected: Date;
  growthRate: number;
  affectedCategories: IntelligenceCategory[];
  recommendedActions: string[];
}

export interface ImprovingArea {
  area: string;
  improvementRate: number;
  positiveSignals: string[];
  timeframe: string;
  contributingFactors: string[];
}

export interface CompetitorMovement {
  competitor: string;
  movement: 'gaining' | 'losing' | 'stable';
  mentionTrend: number;
  sentimentTrend: number;
  keyFactors: string[];
}

export class CompetitiveAnalyticsService {
  private intelligence: CompetitiveIntelligence[] = [];
  private analysisHistory: SentimentAnalysisResult[] = [];
  private trendHistory: TrendDetectionResult[] = [];

  constructor(intelligence: CompetitiveIntelligence[] = []) {
    this.intelligence = intelligence;
  }

  /**
   * Perform comprehensive sentiment analysis
   */
  async analyzeSentiment(timeframe: string = '30d'): Promise<SentimentAnalysisResult> {
    const filteredIntelligence = this.filterByTimeframe(timeframe);
    
    const overall = this.calculateSentimentScore(filteredIntelligence);
    const byCategory = this.analyzeSentimentByCategory(filteredIntelligence);
    const byCompetitor = this.analyzeSentimentByCompetitor(filteredIntelligence);
    const bySource = this.analyzeSentimentBySource(filteredIntelligence);

    const result: SentimentAnalysisResult = {
      overall,
      byCategory,
      byCompetitor,
      bySource,
      timeframe,
      analysisDate: new Date()
    };

    this.analysisHistory.push(result);
    return result;
  }

  /**
   * Detect trends and emerging patterns
   */
  async detectTrends(timeframe: string = '30d'): Promise<TrendDetectionResult> {
    const currentData = this.filterByTimeframe(timeframe);
    const previousData = this.filterByTimeframe(this.getPreviousTimeframe(timeframe));

    const trendingTopics = this.identifyTrendingTopics(currentData, previousData);
    const emergingConcerns = this.identifyEmergingConcerns(currentData, previousData);
    const improvingAreas = this.identifyImprovingAreas(currentData, previousData);
    const competitorMovements = this.analyzeCompetitorMovements(currentData, previousData);

    const result: TrendDetectionResult = {
      trendingTopics,
      emergingConcerns,
      improvingAreas,
      competitorMovements,
      analysisDate: new Date()
    };

    this.trendHistory.push(result);
    return result;
  }

  /**
   * Generate comprehensive trend analysis report
   */
  async generateTrendAnalysis(timeframe: string = '30d'): Promise<TrendAnalysis> {
    const sentimentAnalysis = await this.analyzeSentiment(timeframe);
    const trendDetection = await this.detectTrends(timeframe);
    
    const sentimentTrend = this.generateSentimentTrend(timeframe);
    const volumeTrend = this.generateVolumeTrend(timeframe);
    const keyInsights = this.generateKeyInsights(sentimentAnalysis, trendDetection);
    const actionableRecommendations = this.generateRecommendations(trendDetection);
    const competitorImpact = this.generateCompetitorImpact(trendDetection);

    return {
      id: this.generateId(),
      topic: 'StackOne Market Intelligence',
      timeframe,
      sentimentTrend,
      volumeTrend,
      keyInsights,
      actionableRecommendations,
      competitorImpact,
      lastAnalyzed: new Date()
    };
  }

  /**
   * Calculate sentiment score for a set of intelligence
   */
  private calculateSentimentScore(intelligence: CompetitiveIntelligence[]): SentimentScore {
    if (intelligence.length === 0) {
      return {
        positive: 0,
        negative: 0,
        neutral: 0,
        overallScore: 0,
        confidence: 0,
        totalMentions: 0
      };
    }

    const positive = intelligence.filter(i => i.sentiment === 'positive').length;
    const negative = intelligence.filter(i => i.sentiment === 'negative').length;
    const neutral = intelligence.filter(i => i.sentiment === 'neutral').length;
    const total = intelligence.length;

    const overallScore = (positive - negative) / total;
    const confidence = Math.min(total / 100, 1); // Higher confidence with more data

    return {
      positive: (positive / total) * 100,
      negative: (negative / total) * 100,
      neutral: (neutral / total) * 100,
      overallScore,
      confidence,
      totalMentions: total
    };
  }

  /**
   * Analyze sentiment by category
   */
  private analyzeSentimentByCategory(
    intelligence: CompetitiveIntelligence[]
  ): Record<IntelligenceCategory, SentimentScore> {
    const categories: Record<IntelligenceCategory, SentimentScore> = {} as Record<IntelligenceCategory, SentimentScore>;
    
    const categoryGroups = this.groupByCategory(intelligence);
    
    Object.entries(categoryGroups).forEach(([category, items]) => {
      categories[category as IntelligenceCategory] = this.calculateSentimentScore(items);
    });

    return categories;
  }

  /**
   * Analyze sentiment by competitor
   */
  private analyzeSentimentByCompetitor(
    intelligence: CompetitiveIntelligence[]
  ): Record<string, SentimentScore> {
    const competitors: Record<string, SentimentScore> = {};
    
    // Get all unique competitors
    const allCompetitors = new Set<string>();
    intelligence.forEach(intel => {
      intel.competitors.forEach(comp => allCompetitors.add(comp));
    });

    allCompetitors.forEach(competitor => {
      const competitorIntel = intelligence.filter(intel => 
        intel.competitors.includes(competitor)
      );
      competitors[competitor] = this.calculateSentimentScore(competitorIntel);
    });

    return competitors;
  }

  /**
   * Analyze sentiment by source
   */
  private analyzeSentimentBySource(
    intelligence: CompetitiveIntelligence[]
  ): Record<SourceType, SentimentScore> {
    const sources: Record<SourceType, SentimentScore> = {} as Record<SourceType, SentimentScore>;
    
    const sourceGroups = this.groupBySource(intelligence);
    
    Object.entries(sourceGroups).forEach(([source, items]) => {
      sources[source as SourceType] = this.calculateSentimentScore(items);
    });

    return sources;
  }

  /**
   * Identify trending topics
   */
  private identifyTrendingTopics(
    currentData: CompetitiveIntelligence[],
    previousData: CompetitiveIntelligence[]
  ): TrendingTopic[] {
    const currentTopics = this.extractTopics(currentData);
    const previousTopics = this.extractTopics(previousData);

    const trendingTopics: TrendingTopic[] = [];

    Object.entries(currentTopics).forEach(([topic, currentCount]) => {
      const previousCount = previousTopics[topic] || 0;
      const growthRate = previousCount > 0 ? ((currentCount - previousCount) / previousCount) * 100 : 100;

      if (growthRate > 20 && currentCount >= 3) { // Trending threshold
        const topicIntel = currentData.filter(intel => 
          intel.content.toLowerCase().includes(topic.toLowerCase()) ||
          intel.tags.includes(topic.toLowerCase())
        );

        trendingTopics.push({
          topic,
          mentionCount: currentCount,
          growthRate,
          sentiment: this.calculateSentimentScore(topicIntel),
          keyPhrases: this.extractKeyPhrases(topicIntel),
          timeframe: '30d'
        });
      }
    });

    return trendingTopics.sort((a, b) => b.growthRate - a.growthRate).slice(0, 10);
  }

  /**
   * Identify emerging concerns
   */
  private identifyEmergingConcerns(
    currentData: CompetitiveIntelligence[],
    previousData: CompetitiveIntelligence[]
  ): EmergingConcern[] {
    const concerns: EmergingConcern[] = [];
    
    // Look for new negative intelligence that wasn't present before
    const newNegativeIntel = currentData.filter(intel => 
      intel.sentiment === 'negative' && 
      !previousData.some(prev => prev.content === intel.content)
    );

    // Group by similar concerns
    const concernGroups = this.groupSimilarConcerns(newNegativeIntel);

    concernGroups.forEach(group => {
      if (group.length >= 2) { // Emerging threshold
        const concern = this.extractMainConcern(group);
        const severity = this.assessConcernSeverity(group);
        const affectedCategories = [...new Set(group.map(intel => intel.category))];

        concerns.push({
          concern,
          severity,
          firstDetected: new Date(Math.min(...group.map(intel => intel.dateCollected.getTime()))),
          growthRate: (group.length / Math.max(previousData.length, 1)) * 100,
          affectedCategories,
          recommendedActions: this.generateConcernActions(concern, severity)
        });
      }
    });

    return concerns.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  /**
   * Identify improving areas
   */
  private identifyImprovingAreas(
    currentData: CompetitiveIntelligence[],
    previousData: CompetitiveIntelligence[]
  ): ImprovingArea[] {
    const improvements: ImprovingArea[] = [];

    // Look for categories with improving sentiment
    const currentSentiment = this.analyzeSentimentByCategory(currentData);
    const previousSentiment = this.analyzeSentimentByCategory(previousData);

    Object.entries(currentSentiment).forEach(([category, current]) => {
      const previous = previousSentiment[category as IntelligenceCategory];
      if (previous && current.overallScore > previous.overallScore + 0.1) {
        const improvementRate = ((current.overallScore - previous.overallScore) / Math.abs(previous.overallScore || 0.1)) * 100;
        
        const positiveIntel = currentData.filter(intel => 
          intel.category === category && intel.sentiment === 'positive'
        );

        improvements.push({
          area: this.formatCategoryName(category),
          improvementRate,
          positiveSignals: positiveIntel.map(intel => intel.title).slice(0, 3),
          timeframe: '30d',
          contributingFactors: this.identifyContributingFactors(positiveIntel)
        });
      }
    });

    return improvements.sort((a, b) => b.improvementRate - a.improvementRate);
  }

  /**
   * Analyze competitor movements
   */
  private analyzeCompetitorMovements(
    currentData: CompetitiveIntelligence[],
    previousData: CompetitiveIntelligence[]
  ): CompetitorMovement[] {
    const movements: CompetitorMovement[] = [];
    
    const currentCompetitors = this.analyzeSentimentByCompetitor(currentData);
    const previousCompetitors = this.analyzeSentimentByCompetitor(previousData);

    Object.entries(currentCompetitors).forEach(([competitor, current]) => {
      const previous = previousCompetitors[competitor];
      if (previous) {
        const mentionTrend = ((current.totalMentions - previous.totalMentions) / Math.max(previous.totalMentions, 1)) * 100;
        const sentimentTrend = current.overallScore - previous.overallScore;

        let movement: 'gaining' | 'losing' | 'stable' = 'stable';
        if (mentionTrend > 20 || sentimentTrend > 0.2) movement = 'gaining';
        else if (mentionTrend < -20 || sentimentTrend < -0.2) movement = 'losing';

        if (movement !== 'stable') {
          movements.push({
            competitor,
            movement,
            mentionTrend,
            sentimentTrend,
            keyFactors: this.identifyCompetitorFactors(competitor, currentData)
          });
        }
      }
    });

    return movements;
  }

  // Helper methods
  private filterByTimeframe(timeframe: string): CompetitiveIntelligence[] {
    const days = parseInt(timeframe.replace('d', ''));
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return this.intelligence.filter(intel => intel.dateCollected >= cutoffDate);
  }

  private getPreviousTimeframe(timeframe: string): string {
    const days = parseInt(timeframe.replace('d', ''));
    return `${days * 2}d`; // Compare with previous period of same length
  }

  private groupByCategory(intelligence: CompetitiveIntelligence[]): Record<string, CompetitiveIntelligence[]> {
    const groups: Record<string, CompetitiveIntelligence[]> = {};
    intelligence.forEach(intel => {
      if (!groups[intel.category]) groups[intel.category] = [];
      groups[intel.category].push(intel);
    });
    return groups;
  }

  private groupBySource(intelligence: CompetitiveIntelligence[]): Record<string, CompetitiveIntelligence[]> {
    const groups: Record<string, CompetitiveIntelligence[]> = {};
    intelligence.forEach(intel => {
      if (!groups[intel.source.type]) groups[intel.source.type] = [];
      groups[intel.source.type].push(intel);
    });
    return groups;
  }

  private extractTopics(intelligence: CompetitiveIntelligence[]): Record<string, number> {
    const topics: Record<string, number> = {};
    
    intelligence.forEach(intel => {
      intel.tags.forEach(tag => {
        topics[tag] = (topics[tag] || 0) + 1;
      });
      
      intel.relatedTerms.forEach(term => {
        topics[term] = (topics[term] || 0) + 1;
      });
    });

    return topics;
  }

  private extractKeyPhrases(intelligence: CompetitiveIntelligence[]): string[] {
    // Simple key phrase extraction - in production, use NLP
    const phrases: Record<string, number> = {};
    
    intelligence.forEach(intel => {
      const words = intel.content.toLowerCase().split(/\s+/);
      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`;
        if (phrase.length > 5) {
          phrases[phrase] = (phrases[phrase] || 0) + 1;
        }
      }
    });

    return Object.entries(phrases)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([phrase]) => phrase);
  }

  private groupSimilarConcerns(intelligence: CompetitiveIntelligence[]): CompetitiveIntelligence[][] {
    // Simple grouping by category - in production, use semantic similarity
    const groups: Record<string, CompetitiveIntelligence[]> = {};
    
    intelligence.forEach(intel => {
      if (!groups[intel.category]) groups[intel.category] = [];
      groups[intel.category].push(intel);
    });

    return Object.values(groups);
  }

  private extractMainConcern(group: CompetitiveIntelligence[]): string {
    // Extract the most common concern from the group
    const concerns = group.map(intel => intel.title);
    return concerns[0]; // Simplified - in production, find common themes
  }

  private assessConcernSeverity(group: CompetitiveIntelligence[]): 'low' | 'medium' | 'high' | 'critical' {
    const maxSeverity = Math.max(...group.map(intel => {
      const severityOrder = { low: 1, medium: 2, high: 3, critical: 4 };
      return severityOrder[intel.severity];
    }));

    const severityMap = { 1: 'low', 2: 'medium', 3: 'high', 4: 'critical' };
    return severityMap[maxSeverity as keyof typeof severityMap] as 'low' | 'medium' | 'high' | 'critical';
  }

  private generateConcernActions(concern: string, severity: 'low' | 'medium' | 'high' | 'critical'): string[] {
    const actions = [
      'Monitor trend closely',
      'Prepare response strategy',
      'Update competitive positioning'
    ];

    if (severity === 'high' || severity === 'critical') {
      actions.push('Alert sales team', 'Create battle card');
    }

    return actions;
  }

  private identifyContributingFactors(intelligence: CompetitiveIntelligence[]): string[] {
    return intelligence.map(intel => intel.title).slice(0, 3);
  }

  private identifyCompetitorFactors(competitor: string, intelligence: CompetitiveIntelligence[]): string[] {
    const competitorIntel = intelligence.filter(intel => intel.competitors.includes(competitor));
    return competitorIntel.map(intel => intel.title).slice(0, 3);
  }

  private generateSentimentTrend(timeframe: string): SentimentTrend[] {
    // Generate mock trend data - in production, use historical data
    const days = parseInt(timeframe.replace('d', ''));
    const trend: SentimentTrend[] = [];
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      trend.push({
        date,
        positive: Math.random() * 40 + 30,
        negative: Math.random() * 30 + 20,
        neutral: Math.random() * 30 + 40,
        overallScore: (Math.random() - 0.5) * 0.4
      });
    }
    
    return trend;
  }

  private generateVolumeTrend(timeframe: string): VolumeTrend[] {
    // Generate mock volume data - in production, use historical data
    const days = parseInt(timeframe.replace('d', ''));
    const trend: VolumeTrend[] = [];
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      trend.push({
        date,
        mentionCount: Math.floor(Math.random() * 20) + 5,
        sourceBreakdown: {
          g2: Math.floor(Math.random() * 5),
          capterra: Math.floor(Math.random() * 3),
          linkedin: Math.floor(Math.random() * 8),
          twitter: Math.floor(Math.random() * 4),
          reddit: Math.floor(Math.random() * 2),
          trustradius: Math.floor(Math.random() * 2),
          gartner_peer_insights: Math.floor(Math.random() * 1),
          sales_call: Math.floor(Math.random() * 3),
          win_loss_interview: Math.floor(Math.random() * 2),
          industry_forum: Math.floor(Math.random() * 2),
          analyst_report: Math.floor(Math.random() * 1),
          customer_feedback: Math.floor(Math.random() * 3),
          internal_research: Math.floor(Math.random() * 2)
        }
      });
    }
    
    return trend;
  }

  private generateKeyInsights(
    sentimentAnalysis: SentimentAnalysisResult,
    trendDetection: TrendDetectionResult
  ): string[] {
    const insights: string[] = [];
    
    if (sentimentAnalysis.overall.overallScore < -0.2) {
      insights.push('Overall market sentiment is trending negative - requires attention');
    }
    
    if (trendDetection.emergingConcerns.length > 0) {
      insights.push(`${trendDetection.emergingConcerns.length} new concerns identified`);
    }
    
    if (trendDetection.improvingAreas.length > 0) {
      insights.push(`Positive improvements in ${trendDetection.improvingAreas.length} areas`);
    }
    
    return insights;
  }

  private generateRecommendations(trendDetection: TrendDetectionResult): string[] {
    const recommendations: string[] = [];
    
    trendDetection.emergingConcerns.forEach(concern => {
      recommendations.push(`Address ${concern.concern} with targeted response`);
    });
    
    trendDetection.improvingAreas.forEach(area => {
      recommendations.push(`Leverage positive momentum in ${area.area}`);
    });
    
    return recommendations;
  }

  private generateCompetitorImpact(trendDetection: TrendDetectionResult): CompetitorImpact[] {
    return trendDetection.competitorMovements.map(movement => ({
      competitor: movement.competitor,
      impactScore: Math.abs(movement.mentionTrend + movement.sentimentTrend * 50),
      trendDirection: movement.movement === 'gaining' ? 'improving' : 
                     movement.movement === 'losing' ? 'declining' : 'stable',
      keyFactors: movement.keyFactors
    }));
  }

  private formatCategoryName(category: string): string {
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  // Public methods to update intelligence data
  updateIntelligence(intelligence: CompetitiveIntelligence[]): void {
    this.intelligence = intelligence;
  }

  addIntelligence(intelligence: CompetitiveIntelligence[]): void {
    this.intelligence.push(...intelligence);
  }
}

export const competitiveAnalyticsService = new CompetitiveAnalyticsService();