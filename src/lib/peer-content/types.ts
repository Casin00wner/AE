export interface PeerContent {
  id: string;
  title: string;
  content: string;
  type: ContentType;
  authorId: string;
  authorName: string;
  authorPerformanceLevel: PerformanceLevel;
  tags: string[];
  category: ContentCategory;
  createdAt: Date;
  updatedAt: Date;
  status: ContentStatus;
  votes: ContentVote[];
  reviews: ContentReview[];
  usageStats: ContentUsageStats;
  impactScore: number;
  isSpotlighted: boolean;
}

export type ContentType = 
  | 'battle_story'
  | 'tactical_tip'
  | 'industry_insight'
  | 'objection_handling'
  | 'competitive_intel'
  | 'process_hack';

export type ContentCategory = 
  | 'prospecting'
  | 'discovery'
  | 'demo'
  | 'objection_handling'
  | 'closing'
  | 'competitive'
  | 'technical'
  | 'industry_specific';

export type ContentStatus = 
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'archived';

export type PerformanceLevel = 
  | 'top_performer'
  | 'high_performer'
  | 'consistent_performer'
  | 'developing';

export interface ContentVote {
  id: string;
  contentId: string;
  userId: string;
  voteType: 'upvote' | 'downvote';
  createdAt: Date;
}

export interface ContentReview {
  id: string;
  contentId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number; // 1-5 stars
  feedback: string;
  isExpertReview: boolean;
  createdAt: Date;
}

export interface ContentUsageStats {
  views: number;
  bookmarks: number;
  shares: number;
  appliedCount: number; // How many AEs marked this as "applied"
  successRate: number; // Success rate when applied
  lastViewed: Date;
}

export interface ContentCreator {
  id: string;
  name: string;
  email: string;
  performanceLevel: PerformanceLevel;
  creatorTier: CreatorTier;
  totalContributions: number;
  impactScore: number;
  badges: CreatorBadge[];
  mentorshipAvailable: boolean;
  specialties: string[];
  joinedAt: Date;
}

export type CreatorTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface CreatorBadge {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  earnedAt: Date;
}

export interface ContentSubmission {
  title: string;
  content: string;
  type: ContentType;
  category: ContentCategory;
  tags: string[];
  situationContext?: string;
  resultsAchieved?: string;
  applicableScenarios?: string[];
}

export interface ContentRecommendation {
  content: PeerContent;
  relevanceScore: number;
  reason: string;
  similarSituations: string[];
  authorExpertise: string[];
}

export interface CloserOfTheMonth {
  id: string;
  aeId: string;
  aeName: string;
  month: string;
  year: number;
  achievements: string[];
  keyMetrics: {
    quotaAttainment: number;
    dealsClosed: number;
    avgDealSize: number;
    winRate: number;
  };
  spotlight: {
    story: string;
    methods: string[];
    advice: string;
    jonnyCommentary: string;
  };
  featuredContent: PeerContent[];
  createdAt: Date;
}

export interface ContentSearchFilters {
  type?: ContentType;
  category?: ContentCategory;
  tags?: string[];
  authorPerformanceLevel?: PerformanceLevel;
  minImpactScore?: number;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface ContentAnalytics {
  totalContent: number;
  contentByType: Record<ContentType, number>;
  contentByCategory: Record<ContentCategory, number>;
  topContributors: ContentCreator[];
  mostImpactfulContent: PeerContent[];
  usageTrends: {
    period: string;
    views: number;
    applications: number;
    successRate: number;
  }[];
}