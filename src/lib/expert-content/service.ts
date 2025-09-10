import { 
  SMEProfile, 
  ExpertContent, 
  ContentRecommendation, 
  ContentEngagement, 
  ContentEffectiveness,
  ContentFilter,
  RecommendationRequest,
  SMEContentStats,
  RecommendationContext
} from './types';

export class ExpertContentService {
  private smeProfiles: Map<string, SMEProfile> = new Map();
  private expertContent: Map<string, ExpertContent> = new Map();
  private contentEngagements: ContentEngagement[] = [];
  private contentEffectiveness: Map<string, ContentEffectiveness> = new Map();

  // SME Profile Management
  async createSMEProfile(profile: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<SMEProfile> {
    const smeProfile: SMEProfile = {
      ...profile,
      id: `sme_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.smeProfiles.set(smeProfile.id, smeProfile);
    return smeProfile;
  }

  async updateSMEProfile(id: string, updates: Partial<SMEProfile>): Promise<SMEProfile | null> {
    const profile = this.smeProfiles.get(id);
    if (!profile) return null;

    const updatedProfile = {
      ...profile,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date()
    };

    this.smeProfiles.set(id, updatedProfile);
    return updatedProfile;
  }

  async verifySMEProfile(id: string, verifiedBy: string): Promise<SMEProfile | null> {
    return this.updateSMEProfile(id, {
      verificationStatus: 'verified',
      verifiedBy,
      verifiedAt: new Date()
    });
  }

  async getSMEProfile(id: string): Promise<SMEProfile | null> {
    return this.smeProfiles.get(id) || null;
  }

  async getAllSMEProfiles(verifiedOnly: boolean = false): Promise<SMEProfile[]> {
    const profiles = Array.from(this.smeProfiles.values());
    return verifiedOnly ? profiles.filter(p => p.verificationStatus === 'verified') : profiles;
  }

  // Content Management
  async createExpertContent(content: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'>): Promise<ExpertContent> {
    const expertContent: ExpertContent = {
      ...content,
      id: `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.expertContent.set(expertContent.id, expertContent);
    
    // Initialize effectiveness tracking
    this.contentEffectiveness.set(expertContent.id, {
      contentId: expertContent.id,
      metrics: {
        totalViews: 0,
        totalEngagements: 0,
        averageRating: 0,
        completionRate: 0,
        applicationRate: 0,
        improvementCorrelation: 0
      },
      userFeedback: {
        helpful: 0,
        notHelpful: 0,
        comments: []
      },
      personalityPreference: {
        standard: 0,
        jonnySales: 0
      },
      lastUpdated: new Date()
    });

    return expertContent;
  }

  async updateExpertContent(id: string, updates: Partial<ExpertContent>): Promise<ExpertContent | null> {
    const content = this.expertContent.get(id);
    if (!content) return null;

    const updatedContent = {
      ...content,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date()
    };

    this.expertContent.set(id, updatedContent);
    return updatedContent;
  }

  async verifyExpertContent(id: string, verifiedBy: string): Promise<ExpertContent | null> {
    return this.updateExpertContent(id, {
      verificationStatus: 'verified',
      verifiedBy,
      verifiedAt: new Date()
    });
  }

  async getExpertContent(id: string): Promise<ExpertContent | null> {
    return this.expertContent.get(id) || null;
  }

  async searchExpertContent(filter: ContentFilter): Promise<ExpertContent[]> {
    let content = Array.from(this.expertContent.values());

    // Apply filters
    if (filter.verifiedOnly) {
      content = content.filter(c => c.verificationStatus === 'verified');
    }

    if (filter.contentType?.length) {
      content = content.filter(c => filter.contentType!.includes(c.contentType));
    }

    if (filter.topics?.length) {
      content = content.filter(c => 
        c.topics.some(topic => filter.topics!.includes(topic))
      );
    }

    if (filter.skillLevel?.length) {
      content = content.filter(c => filter.skillLevel!.includes(c.skillLevel));
    }

    if (filter.industry?.length) {
      content = content.filter(c => 
        c.industry?.some(ind => filter.industry!.includes(ind))
      );
    }

    if (filter.salesRelevance?.length) {
      content = content.filter(c => filter.salesRelevance!.includes(c.salesRelevance));
    }

    if (filter.author) {
      content = content.filter(c => 
        c.author.toLowerCase().includes(filter.author!.toLowerCase())
      );
    }

    if (filter.smeId) {
      content = content.filter(c => c.smeId === filter.smeId);
    }

    if (filter.publishedAfter) {
      content = content.filter(c => c.publishedAt >= filter.publishedAfter!);
    }

    if (filter.publishedBefore) {
      content = content.filter(c => c.publishedAt <= filter.publishedBefore!);
    }

    if (filter.minDuration) {
      content = content.filter(c => (c.duration || 0) >= filter.minDuration!);
    }

    if (filter.maxDuration) {
      content = content.filter(c => (c.duration || 0) <= filter.maxDuration!);
    }

    return content;
  }

  // Content Recommendation Engine
  async getContentRecommendations(request: RecommendationRequest): Promise<ContentRecommendation[]> {
    const { userId, context, personality, maxResults = 10, excludeContentIds = [] } = request;
    
    // Get all verified content
    let content = Array.from(this.expertContent.values())
      .filter(c => c.verificationStatus === 'verified')
      .filter(c => !excludeContentIds.includes(c.id));

    // Calculate relevance scores and create recommendations
    const recommendations: ContentRecommendation[] = [];

    for (const item of content) {
      const relevanceScore = this.calculateRelevanceScore(item, context);
      const reason = this.generateRecommendationReason(item, context);
      const personalityCommentary = this.generatePersonalityCommentary(item, context, personality);

      recommendations.push({
        contentId: item.id,
        content: item,
        relevanceScore,
        reason,
        context,
        personalityCommentary
      });
    }

    // Sort by relevance score and return top results
    return recommendations
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, maxResults);
  }

  private calculateRelevanceScore(content: ExpertContent, context: RecommendationContext): number {
    let score = 0;

    // Base score from sales relevance
    switch (content.salesRelevance) {
      case 'high': score += 30; break;
      case 'medium': score += 20; break;
      case 'low': score += 10; break;
    }

    // Topic matching
    if (context.recentTopics?.length) {
      const topicMatches = content.topics.filter(topic => 
        context.recentTopics!.some(recent => 
          recent.toLowerCase().includes(topic.toLowerCase()) ||
          topic.toLowerCase().includes(recent.toLowerCase())
        )
      ).length;
      score += topicMatches * 15;
    }

    // Industry matching
    if (context.dealContext?.industry && content.industry?.includes(context.dealContext.industry)) {
      score += 25;
    }

    // Skill level matching
    if (context.skillLevel === content.skillLevel) {
      score += 20;
    }

    // Current challenge matching
    if (context.currentChallenge) {
      const challengeKeywords = context.currentChallenge.toLowerCase().split(' ');
      const contentText = (content.title + ' ' + content.description + ' ' + content.summary).toLowerCase();
      const keywordMatches = challengeKeywords.filter(keyword => 
        contentText.includes(keyword)
      ).length;
      score += keywordMatches * 10;
    }

    // Content effectiveness boost
    const effectiveness = this.contentEffectiveness.get(content.id);
    if (effectiveness) {
      score += effectiveness.metrics.averageRating * 5;
      score += effectiveness.metrics.applicationRate * 10;
    }

    return Math.min(score, 100); // Cap at 100
  }

  private generateRecommendationReason(content: ExpertContent, context: RecommendationContext): string {
    const reasons: string[] = [];

    if (context.currentChallenge) {
      reasons.push(`Addresses your current challenge: ${context.currentChallenge}`);
    }

    if (context.recentTopics?.length) {
      const matchingTopics = content.topics.filter(topic => 
        context.recentTopics!.some(recent => 
          recent.toLowerCase().includes(topic.toLowerCase())
        )
      );
      if (matchingTopics.length > 0) {
        reasons.push(`Covers topics you've been exploring: ${matchingTopics.join(', ')}`);
      }
    }

    if (context.dealContext?.industry && content.industry?.includes(context.dealContext.industry)) {
      reasons.push(`Relevant to your ${context.dealContext.industry} deals`);
    }

    if (content.salesRelevance === 'high') {
      reasons.push('Highly relevant for sales professionals');
    }

    const effectiveness = this.contentEffectiveness.get(content.id);
    if (effectiveness && effectiveness.metrics.averageRating > 4) {
      reasons.push(`Highly rated by other AEs (${effectiveness.metrics.averageRating.toFixed(1)}/5)`);
    }

    return reasons.length > 0 ? reasons.join('. ') : 'Recommended based on your profile and interests';
  }

  private generatePersonalityCommentary(
    content: ExpertContent, 
    context: RecommendationContext, 
    personality: 'standard' | 'jonny_sales'
  ): { standard: string; jonnySales: string } {
    const standardCommentary = this.generateStandardCommentary(content, context);
    const jonnySalesCommentary = this.generateJonnySalesCommentary(content, context);

    return {
      standard: standardCommentary,
      jonnySales: jonnySalesCommentary
    };
  }

  private generateStandardCommentary(content: ExpertContent, context: RecommendationContext): string {
    const templates = [
      `This ${content.contentType} from ${content.author} provides structured insights on ${content.topics.join(', ')}. The key takeaways align well with current sales best practices.`,
      `${content.author}'s expertise in ${content.topics[0]} makes this ${content.contentType} particularly valuable for your current focus areas.`,
      `This content offers practical frameworks you can apply immediately to improve your ${content.topics.join(' and ')} skills.`,
      `Based on your recent interests, this ${content.contentType} provides the depth and actionable insights you're looking for.`
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  private generateJonnySalesCommentary(content: ExpertContent, context: RecommendationContext): string {
    const authorInsights = {
      'Todd Janzen': "Todd knows his stuff when it comes to sales engineering. This isn't theoretical BS - it's real-world wisdom from someone who's been in the trenches.",
      'Seth Godin': "Seth cuts through the marketing fluff and gets to what actually matters. Don't just read this because it's cool - use it to solve real problems.",
      'default': `${content.author} isn't just talking theory here - this is battle-tested advice from someone who's actually done the work.`
    };

    const personalityTemplates = [
      `Look, ${authorInsights[content.author as keyof typeof authorInsights] || authorInsights.default} Better to be a smart ass than a dumb ass - dive into this ${content.contentType} and actually apply what you learn.`,
      `Here's the thing about ${content.author} - they don't waste your time with corporate speak. This ${content.contentType} on ${content.topics[0]} is exactly what you need right now. You're already ahead of 99% of people just by seeking this out.`,
      `I know this feels overwhelming, but ${content.author} breaks it down in a way that actually makes sense. Don't just consume this content - use it to kick ass in your next ${context.dealContext?.stage || 'sales situation'}.`,
      `SW SW SW - Some will get value from this, some won't, so what! But you're not some people. This ${content.contentType} is going to give you an edge that most AEs don't have.`
    ];

    return personalityTemplates[Math.floor(Math.random() * personalityTemplates.length)];
  }

  // Engagement Tracking
  async trackContentEngagement(engagement: Omit<ContentEngagement, 'id' | 'createdAt'>): Promise<ContentEngagement> {
    const contentEngagement: ContentEngagement = {
      ...engagement,
      id: `engagement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };

    this.contentEngagements.push(contentEngagement);
    await this.updateContentEffectiveness(engagement.contentId);
    
    return contentEngagement;
  }

  async getUserEngagements(userId: string): Promise<ContentEngagement[]> {
    return this.contentEngagements.filter(e => e.userId === userId);
  }

  async getContentEngagements(contentId: string): Promise<ContentEngagement[]> {
    return this.contentEngagements.filter(e => e.contentId === contentId);
  }

  // Content Effectiveness Measurement
  private async updateContentEffectiveness(contentId: string): Promise<void> {
    const engagements = this.contentEngagements.filter(e => e.contentId === contentId);
    const effectiveness = this.contentEffectiveness.get(contentId);
    
    if (!effectiveness) return;

    // Calculate metrics
    const totalViews = engagements.filter(e => e.engagementType === 'view').length;
    const totalEngagements = engagements.length;
    const ratings = engagements
      .filter(e => e.engagementData?.rating)
      .map(e => e.engagementData!.rating!);
    const averageRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    
    const completions = engagements.filter(e => e.engagementType === 'complete').length;
    const completionRate = totalViews > 0 ? completions / totalViews : 0;
    
    const applications = engagements.filter(e => e.engagementType === 'apply').length;
    const applicationRate = totalViews > 0 ? applications / totalViews : 0;

    const helpful = engagements.filter(e => e.engagementData?.feedback === 'helpful').length;
    const notHelpful = engagements.filter(e => e.engagementData?.feedback === 'not_helpful').length;

    const standardPersonality = engagements.filter(e => e.context?.personality === 'standard').length;
    const jonnySalesPersonality = engagements.filter(e => e.context?.personality === 'jonny_sales').length;

    // Update effectiveness
    effectiveness.metrics = {
      totalViews,
      totalEngagements,
      averageRating,
      completionRate,
      applicationRate,
      improvementCorrelation: 0 // Would need performance data to calculate
    };

    effectiveness.userFeedback = {
      helpful,
      notHelpful,
      comments: engagements
        .filter(e => e.engagementData?.feedback && e.engagementData.feedback !== 'helpful' && e.engagementData.feedback !== 'not_helpful')
        .map(e => e.engagementData!.feedback!)
    };

    effectiveness.personalityPreference = {
      standard: standardPersonality,
      jonnySales: jonnySalesPersonality
    };

    effectiveness.lastUpdated = new Date();
  }

  async getContentEffectiveness(contentId: string): Promise<ContentEffectiveness | null> {
    return this.contentEffectiveness.get(contentId) || null;
  }

  async getAllContentEffectiveness(): Promise<ContentEffectiveness[]> {
    return Array.from(this.contentEffectiveness.values());
  }

  // SME Statistics
  async getSMEContentStats(smeId: string): Promise<SMEContentStats | null> {
    const sme = this.smeProfiles.get(smeId);
    if (!sme) return null;

    const smeContent = Array.from(this.expertContent.values()).filter(c => c.smeId === smeId);
    const verifiedContent = smeContent.filter(c => c.verificationStatus === 'verified');
    
    const allEngagements = this.contentEngagements.filter(e => 
      smeContent.some(c => c.id === e.contentId)
    );

    const ratings = allEngagements
      .filter(e => e.engagementData?.rating)
      .map(e => e.engagementData!.rating!);
    const averageRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    const topicCounts = new Map<string, number>();
    smeContent.forEach(content => {
      content.topics.forEach(topic => {
        topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
      });
    });

    const topTopics = Array.from(topicCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic]) => topic);

    // Calculate effectiveness score based on engagement and ratings
    const effectivenessScore = Math.min(
      (averageRating * 20) + 
      (allEngagements.length * 0.1) + 
      (verifiedContent.length * 5),
      100
    );

    return {
      smeId,
      totalContent: smeContent.length,
      verifiedContent: verifiedContent.length,
      averageRating,
      totalEngagements: allEngagements.length,
      topTopics,
      effectivenessScore
    };
  }
}

export const expertContentService = new ExpertContentService();