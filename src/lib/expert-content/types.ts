export interface SMEProfile {
  id: string;
  name: string;
  title: string;
  company?: string;
  expertise: string[];
  bio: string;
  profileImage?: string;
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verifiedBy?: string;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpertContent {
  id: string;
  title: string;
  description: string;
  contentType: 'podcast' | 'article' | 'video' | 'book' | 'whitepaper' | 'case_study' | 'research_report';
  url: string;
  author: string;
  smeId?: string; // Reference to SME profile if applicable
  publishedAt: Date;
  duration?: number; // For podcasts/videos in minutes
  readingTime?: number; // For articles in minutes
  topics: string[];
  salesRelevance: 'high' | 'medium' | 'low';
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  industry?: string[];
  tags: string[];
  summary: string;
  keyTakeaways: string[];
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verifiedBy?: string;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentRecommendation {
  contentId: string;
  content: ExpertContent;
  relevanceScore: number;
  reason: string;
  context: RecommendationContext;
  personalityCommentary: {
    standard: string;
    jonnySales: string;
  };
}

export interface RecommendationContext {
  userId: string;
  currentChallenge?: string;
  skillLevel?: string;
  recentTopics?: string[];
  dealContext?: {
    stage: string;
    competitors?: string[];
    industry?: string;
  };
  learningGoals?: string[];
}

export interface ContentEngagement {
  id: string;
  userId: string;
  contentId: string;
  engagementType: 'view' | 'like' | 'bookmark' | 'share' | 'complete' | 'apply';
  engagementData?: {
    timeSpent?: number;
    completionPercentage?: number;
    rating?: number;
    feedback?: string;
  };
  context?: {
    source: 'recommendation' | 'search' | 'browse';
    personality?: 'standard' | 'jonny_sales';
  };
  createdAt: Date;
}

export interface ContentEffectiveness {
  contentId: string;
  metrics: {
    totalViews: number;
    totalEngagements: number;
    averageRating: number;
    completionRate: number;
    applicationRate: number; // How often users apply the advice
    improvementCorrelation: number; // Correlation with performance improvement
  };
  userFeedback: {
    helpful: number;
    notHelpful: number;
    comments: string[];
  };
  personalityPreference: {
    standard: number;
    jonnySales: number;
  };
  lastUpdated: Date;
}

export interface ContentFilter {
  contentType?: string[];
  topics?: string[];
  skillLevel?: string[];
  industry?: string[];
  salesRelevance?: string[];
  author?: string;
  smeId?: string;
  publishedAfter?: Date;
  publishedBefore?: Date;
  minDuration?: number;
  maxDuration?: number;
  verifiedOnly?: boolean;
}

export interface RecommendationRequest {
  userId: string;
  context: RecommendationContext;
  personality: 'standard' | 'jonny_sales';
  maxResults?: number;
  excludeContentIds?: string[];
}

export interface SMEContentStats {
  smeId: string;
  totalContent: number;
  verifiedContent: number;
  averageRating: number;
  totalEngagements: number;
  topTopics: string[];
  effectivenessScore: number;
}