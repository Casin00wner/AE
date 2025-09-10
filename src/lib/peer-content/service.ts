import { 
  PeerContent, 
  ContentSubmission, 
  ContentVote, 
  ContentReview, 
  ContentCreator, 
  ContentRecommendation,
  CloserOfTheMonth,
  ContentSearchFilters,
  ContentAnalytics,
  ContentType,
  ContentCategory,
  ContentStatus,
  PerformanceLevel,
  CreatorTier
} from './types';

export class PeerContentService {
  private contents: Map<string, PeerContent> = new Map();
  private creators: Map<string, ContentCreator> = new Map();
  private closerSpotlights: Map<string, CloserOfTheMonth> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  // Content Submission
  async submitContent(authorId: string, submission: ContentSubmission): Promise<PeerContent> {
    const creator = this.creators.get(authorId);
    if (!creator) {
      throw new Error('Creator not found');
    }

    const content: PeerContent = {
      id: this.generateId(),
      title: submission.title,
      content: submission.content,
      type: submission.type,
      authorId,
      authorName: creator.name,
      authorPerformanceLevel: creator.performanceLevel,
      tags: submission.tags,
      category: submission.category,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'submitted',
      votes: [],
      reviews: [],
      usageStats: {
        views: 0,
        bookmarks: 0,
        shares: 0,
        appliedCount: 0,
        successRate: 0,
        lastViewed: new Date()
      },
      impactScore: 0,
      isSpotlighted: false
    };

    this.contents.set(content.id, content);
    return content;
  }

  // Peer Review and Voting
  async voteOnContent(contentId: string, userId: string, voteType: 'upvote' | 'downvote'): Promise<void> {
    const content = this.contents.get(contentId);
    if (!content) {
      throw new Error('Content not found');
    }

    // Remove existing vote from this user
    content.votes = content.votes.filter(vote => vote.userId !== userId);

    // Add new vote
    const vote: ContentVote = {
      id: this.generateId(),
      contentId,
      userId,
      voteType,
      createdAt: new Date()
    };

    content.votes.push(vote);
    this.updateImpactScore(content);
    this.contents.set(contentId, content);
  }

  async reviewContent(contentId: string, reviewerId: string, rating: number, feedback: string, isExpert: boolean = false): Promise<void> {
    const content = this.contents.get(contentId);
    if (!content) {
      throw new Error('Content not found');
    }

    const reviewer = this.creators.get(reviewerId);
    const review: ContentReview = {
      id: this.generateId(),
      contentId,
      reviewerId,
      reviewerName: reviewer?.name || 'Anonymous',
      rating,
      feedback,
      isExpertReview: isExpert,
      createdAt: new Date()
    };

    content.reviews.push(review);
    this.updateContentStatus(content);
    this.updateImpactScore(content);
    this.contents.set(contentId, content);
  }

  // Content Recommendation Engine
  async getRecommendations(userId: string, salesSituation: string, category?: ContentCategory): Promise<ContentRecommendation[]> {
    const approvedContent = Array.from(this.contents.values())
      .filter(content => content.status === 'approved');

    const recommendations: ContentRecommendation[] = [];

    for (const content of approvedContent) {
      const relevanceScore = this.calculateRelevanceScore(content, salesSituation, category);
      
      if (relevanceScore > 0.3) {
        const creator = this.creators.get(content.authorId);
        recommendations.push({
          content,
          relevanceScore,
          reason: this.generateRecommendationReason(content, salesSituation),
          similarSituations: this.findSimilarSituations(content, salesSituation),
          authorExpertise: creator?.specialties || []
        });
      }
    }

    return recommendations
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 10);
  }

  // Content Discovery
  async searchContent(filters: ContentSearchFilters): Promise<PeerContent[]> {
    let results = Array.from(this.contents.values())
      .filter(content => content.status === 'approved');

    if (filters.type) {
      results = results.filter(content => content.type === filters.type);
    }

    if (filters.category) {
      results = results.filter(content => content.category === filters.category);
    }

    if (filters.tags && filters.tags.length > 0) {
      results = results.filter(content => 
        filters.tags!.some(tag => content.tags.includes(tag))
      );
    }

    if (filters.authorPerformanceLevel) {
      results = results.filter(content => 
        content.authorPerformanceLevel === filters.authorPerformanceLevel
      );
    }

    if (filters.minImpactScore) {
      results = results.filter(content => content.impactScore >= filters.minImpactScore!);
    }

    return results.sort((a, b) => b.impactScore - a.impactScore);
  }

  // Creator Management
  async getTopCreators(limit: number = 10): Promise<ContentCreator[]> {
    return Array.from(this.creators.values())
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, limit);
  }

  async promoteCreator(creatorId: string): Promise<void> {
    const creator = this.creators.get(creatorId);
    if (!creator) {
      throw new Error('Creator not found');
    }

    const tierOrder: CreatorTier[] = ['bronze', 'silver', 'gold', 'platinum'];
    const currentIndex = tierOrder.indexOf(creator.creatorTier);
    
    if (currentIndex < tierOrder.length - 1) {
      creator.creatorTier = tierOrder[currentIndex + 1];
      this.creators.set(creatorId, creator);
    }
  }

  // Closer of the Month
  async createCloserSpotlight(
    aeId: string, 
    month: string, 
    year: number, 
    achievements: string[],
    keyMetrics: any,
    story: string,
    methods: string[],
    advice: string
  ): Promise<CloserOfTheMonth> {
    const creator = this.creators.get(aeId);
    if (!creator) {
      throw new Error('AE not found');
    }

    const jonnyCommentary = this.generateJonnyCommentary(creator, achievements, keyMetrics, story);
    const featuredContent = Array.from(this.contents.values())
      .filter(content => content.authorId === aeId && content.status === 'approved')
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 3);

    const spotlight: CloserOfTheMonth = {
      id: this.generateId(),
      aeId,
      aeName: creator.name,
      month,
      year,
      achievements,
      keyMetrics,
      spotlight: {
        story,
        methods,
        advice,
        jonnyCommentary
      },
      featuredContent,
      createdAt: new Date()
    };

    const spotlightKey = `${year}-${month}`;
    this.closerSpotlights.set(spotlightKey, spotlight);
    
    // Mark featured content as spotlighted
    featuredContent.forEach(content => {
      content.isSpotlighted = true;
      this.contents.set(content.id, content);
    });

    return spotlight;
  }

  async getCloserSpotlight(month: string, year: number): Promise<CloserOfTheMonth | null> {
    const spotlightKey = `${year}-${month}`;
    return this.closerSpotlights.get(spotlightKey) || null;
  }

  async getAllCloserSpotlights(): Promise<CloserOfTheMonth[]> {
    return Array.from(this.closerSpotlights.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Analytics
  async getContentAnalytics(): Promise<ContentAnalytics> {
    const allContent = Array.from(this.contents.values());
    const allCreators = Array.from(this.creators.values());

    const contentByType = allContent.reduce((acc, content) => {
      acc[content.type] = (acc[content.type] || 0) + 1;
      return acc;
    }, {} as Record<ContentType, number>);

    const contentByCategory = allContent.reduce((acc, content) => {
      acc[content.category] = (acc[content.category] || 0) + 1;
      return acc;
    }, {} as Record<ContentCategory, number>);

    return {
      totalContent: allContent.length,
      contentByType,
      contentByCategory,
      topContributors: allCreators
        .sort((a, b) => b.impactScore - a.impactScore)
        .slice(0, 10),
      mostImpactfulContent: allContent
        .filter(content => content.status === 'approved')
        .sort((a, b) => b.impactScore - a.impactScore)
        .slice(0, 10),
      usageTrends: this.generateUsageTrends()
    };
  }

  // Private helper methods
  private updateImpactScore(content: PeerContent): void {
    const upvotes = content.votes.filter(vote => vote.voteType === 'upvote').length;
    const downvotes = content.votes.filter(vote => vote.voteType === 'downvote').length;
    const avgRating = content.reviews.length > 0 
      ? content.reviews.reduce((sum, review) => sum + review.rating, 0) / content.reviews.length 
      : 0;

    content.impactScore = (upvotes - downvotes) * 10 + 
                         avgRating * 20 + 
                         content.usageStats.appliedCount * 15 +
                         content.usageStats.views * 0.1;
  }

  private updateContentStatus(content: PeerContent): void {
    if (content.reviews.length >= 3) {
      const avgRating = content.reviews.reduce((sum, review) => sum + review.rating, 0) / content.reviews.length;
      content.status = avgRating >= 3.5 ? 'approved' : 'rejected';
    }
  }

  private calculateRelevanceScore(content: PeerContent, salesSituation: string, category?: ContentCategory): number {
    let score = 0;

    // Category match
    if (category && content.category === category) {
      score += 0.4;
    }

    // Tag relevance
    const situationWords = salesSituation.toLowerCase().split(' ');
    const tagMatches = content.tags.filter(tag => 
      situationWords.some(word => tag.toLowerCase().includes(word))
    ).length;
    score += (tagMatches / content.tags.length) * 0.3;

    // Content relevance
    const contentWords = content.content.toLowerCase();
    const matchingWords = situationWords.filter(word => 
      word.length > 3 && contentWords.includes(word)
    ).length;
    score += (matchingWords / situationWords.length) * 0.2;

    // Impact score bonus
    score += Math.min(content.impactScore / 1000, 0.1);

    return Math.min(score, 1);
  }

  private generateRecommendationReason(content: PeerContent, salesSituation: string): string {
    const reasons = [
      `This ${content.type.replace('_', ' ')} from ${content.authorName} addresses similar challenges`,
      `High-impact content (${content.impactScore} points) that's helped other AEs`,
      `Proven technique with ${content.usageStats.successRate}% success rate`,
      `Expert-reviewed content from a ${content.authorPerformanceLevel.replace('_', ' ')}`
    ];

    return reasons[Math.floor(Math.random() * reasons.length)];
  }

  private findSimilarSituations(content: PeerContent, salesSituation: string): string[] {
    // Simplified similarity matching
    return [
      'Similar competitive situation',
      'Same objection type',
      'Comparable deal size and complexity'
    ];
  }

  private generateJonnyCommentary(
    creator: ContentCreator, 
    achievements: string[], 
    keyMetrics: any, 
    story: string
  ): string {
    const commentaries = [
      `Look, ${creator.name} didn't get here by accident. ${keyMetrics.quotaAttainment}% of quota? That's not luck, that's skill. Better to be a smart ass than a dumb ass - study what they're doing and apply it to your own deals.`,
      
      `Here's the thing about ${creator.name} - they've figured out what most AEs never learn: ${achievements[0]}. SW SW SW - some will, some won't, so what! But when you know what works, you can focus on the prospects who will.`,
      
      `${creator.name} gets it. An unexamined life is not worth living, and they've examined every deal, every objection, every win and loss. That's why they're closing ${keyMetrics.dealsClosed} deals while others are still figuring out their pitch.`,
      
      `Don't just read ${creator.name}'s story and move on. This is battle-tested wisdom from someone who's been in the trenches. ${keyMetrics.winRate}% win rate doesn't happen by following scripts - it happens by understanding what really works and having the guts to execute.`
    ];

    return commentaries[Math.floor(Math.random() * commentaries.length)];
  }

  private generateUsageTrends(): any[] {
    // Simplified trend data
    return [
      { period: 'Last 30 days', views: 1250, applications: 89, successRate: 0.73 },
      { period: 'Last 60 days', views: 2100, applications: 156, successRate: 0.71 },
      { period: 'Last 90 days', views: 3200, applications: 234, successRate: 0.69 }
    ];
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private initializeSampleData(): void {
    // Sample creators
    const sampleCreators: ContentCreator[] = [
      {
        id: 'creator1',
        name: 'Sarah Chen',
        email: 'sarah.chen@stackone.com',
        performanceLevel: 'top_performer',
        creatorTier: 'gold',
        totalContributions: 12,
        impactScore: 850,
        badges: [
          {
            id: 'badge1',
            name: 'Objection Handler',
            description: 'Master of handling technical objections',
            iconUrl: '/badges/objection-handler.svg',
            earnedAt: new Date('2024-01-15')
          }
        ],
        mentorshipAvailable: true,
        specialties: ['technical_objections', 'workday_integrations', 'enterprise_sales'],
        joinedAt: new Date('2023-06-01')
      },
      {
        id: 'creator2',
        name: 'Mike Rodriguez',
        email: 'mike.rodriguez@stackone.com',
        performanceLevel: 'top_performer',
        creatorTier: 'platinum',
        totalContributions: 18,
        impactScore: 1200,
        badges: [
          {
            id: 'badge2',
            name: 'Deal Closer',
            description: 'Consistently closes complex enterprise deals',
            iconUrl: '/badges/deal-closer.svg',
            earnedAt: new Date('2024-02-20')
          }
        ],
        mentorshipAvailable: true,
        specialties: ['competitive_positioning', 'enterprise_closing', 'roi_justification'],
        joinedAt: new Date('2023-03-15')
      }
    ];

    sampleCreators.forEach(creator => {
      this.creators.set(creator.id, creator);
    });

    // Sample content
    const sampleContent: PeerContent[] = [
      {
        id: 'content1',
        title: 'Handling the "We\'ll Build It Ourselves" Objection',
        content: 'When prospects say they can build integrations in-house, I always ask: "How many engineers do you want to dedicate to maintaining Workday\'s authentication changes?" Most realize they need those engineers building their core product, not chasing API updates.',
        type: 'objection_handling',
        authorId: 'creator1',
        authorName: 'Sarah Chen',
        authorPerformanceLevel: 'top_performer',
        tags: ['workday', 'technical_objections', 'build_vs_buy'],
        category: 'technical',
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10'),
        status: 'approved',
        votes: [
          { id: 'vote1', contentId: 'content1', userId: 'user1', voteType: 'upvote', createdAt: new Date() },
          { id: 'vote2', contentId: 'content1', userId: 'user2', voteType: 'upvote', createdAt: new Date() }
        ],
        reviews: [
          {
            id: 'review1',
            contentId: 'content1',
            reviewerId: 'creator2',
            reviewerName: 'Mike Rodriguez',
            rating: 5,
            feedback: 'This approach has worked for me multiple times. Great framing.',
            isExpertReview: false,
            createdAt: new Date()
          }
        ],
        usageStats: {
          views: 45,
          bookmarks: 12,
          shares: 8,
          appliedCount: 15,
          successRate: 0.8,
          lastViewed: new Date()
        },
        impactScore: 320,
        isSpotlighted: false
      }
    ];

    sampleContent.forEach(content => {
      this.contents.set(content.id, content);
    });
  }
}

export const peerContentService = new PeerContentService();