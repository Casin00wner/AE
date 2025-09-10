/**
 * Types for the StackOne Competitive Intelligence System ("Haterade")
 * Following the mantra: "Don't believe the haters, but do listen to what they are saying"
 */

export interface CompetitiveIntelligence {
  id: string;
  title: string;
  content: string;
  source: IntelligenceSource;
  category: IntelligenceCategory;
  sentiment: 'positive' | 'negative' | 'neutral';
  severity: 'low' | 'medium' | 'high' | 'critical';
  competitors: string[];
  tags: string[];
  dateCollected: Date;
  lastUpdated: Date;
  isVerified: boolean;
  verificationSource?: string;
  mitigationStrategy?: string;
  relatedTerms: string[];
  stackOneSpecific: boolean;
}

export interface IntelligenceSource {
  type: SourceType;
  name: string;
  url?: string;
  credibility: 'low' | 'medium' | 'high';
  lastScraped?: Date;
}

export type SourceType = 
  | 'g2'
  | 'capterra'
  | 'trustradius'
  | 'gartner_peer_insights'
  | 'linkedin'
  | 'twitter'
  | 'reddit'
  | 'sales_call'
  | 'win_loss_interview'
  | 'industry_forum'
  | 'analyst_report'
  | 'customer_feedback'
  | 'internal_research';

export type IntelligenceCategory = 
  | 'product_limitations'
  | 'pricing_concerns'
  | 'feature_gaps'
  | 'implementation_challenges'
  | 'support_issues'
  | 'market_positioning'
  | 'competitive_advantages'
  | 'customer_complaints'
  | 'integration_complexity'
  | 'security_concerns'
  | 'performance_issues'
  | 'user_experience';

export interface MarketFeedback {
  id: string;
  competitiveIntelligenceId: string;
  feedback: string;
  customerSegment: string;
  dealSize?: string;
  industry?: string;
  useCase?: string;
  outcome: 'won' | 'lost' | 'ongoing';
  competitorMentioned?: string;
  objectionType?: string;
  responseStrategy?: string;
  effectiveness?: 'high' | 'medium' | 'low';
  dateRecorded: Date;
}

export interface CompetitorProfile {
  id: string;
  name: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  marketPosition: string;
  targetCustomers: string[];
  pricingModel: string;
  keyDifferentiators: string[];
  commonObjections: string[];
  counterStrategies: string[];
  lastUpdated: Date;
}

export interface HateradeDelivery {
  id: string;
  userId: string;
  competitiveIntelligenceIds: string[];
  context: SalesContext;
  personalityType: 'standard' | 'jonny_sales';
  deliveryMessage: string;
  visualElements: HateradeVisuals;
  consumptionMetrics: ConsumptionMetrics;
  dateDelivered: Date;
}

export interface SalesContext {
  dealId?: string;
  accountId?: string;
  dealStage?: string;
  competitors?: string[];
  industry?: string;
  customerSegment?: string;
  currentChallenge?: string;
}

export interface HateradeVisuals {
  bottleIcon: string;
  brandingElements: string[];
  colorScheme: 'standard' | 'warning' | 'critical';
  motivationalMessage: string;
}

export interface ConsumptionMetrics {
  viewCount: number;
  timeSpent: number;
  actionsTaken: string[];
  effectivenessRating?: number;
  helpfulnessVotes?: number;
  dealOutcomeCorrelation?: 'positive' | 'negative' | 'neutral';
}

export interface TrendAnalysis {
  id: string;
  topic: string;
  timeframe: string;
  sentimentTrend: SentimentTrend[];
  volumeTrend: VolumeTrend[];
  keyInsights: string[];
  actionableRecommendations: string[];
  competitorImpact: CompetitorImpact[];
  lastAnalyzed: Date;
}

export interface SentimentTrend {
  date: Date;
  positive: number;
  negative: number;
  neutral: number;
  overallScore: number;
}

export interface VolumeTrend {
  date: Date;
  mentionCount: number;
  sourceBreakdown: Record<SourceType, number>;
}

export interface CompetitorImpact {
  competitor: string;
  impactScore: number;
  trendDirection: 'improving' | 'declining' | 'stable';
  keyFactors: string[];
}

// StackOne-specific intelligence types
export interface StackOneIntelligence extends CompetitiveIntelligence {
  workdayComplexity?: WorkdayComplexityFeedback;
  apiAbstractionConcerns?: ApiAbstractionFeedback;
  unifiedApiPerception?: UnifiedApiPerception;
  integrationChallenges?: IntegrationChallenge[];
}

export interface WorkdayComplexityFeedback {
  authenticationConcerns: string[];
  soapVsRestIssues: string[];
  featureOversimplification: string[];
  enterpriseFeatureConcerns: string[];
}

export interface ApiAbstractionFeedback {
  directControlPreference: string[];
  abstractionLimitations: string[];
  customizationConcerns: string[];
  performanceImpact: string[];
}

export interface UnifiedApiPerception {
  developerFeedback: string[];
  businessValueUnderstanding: string[];
  competitiveComparisons: string[];
  adoptionBarriers: string[];
}

export interface IntegrationChallenge {
  system: string;
  challenge: string;
  complexity: 'low' | 'medium' | 'high';
  commonSolutions: string[];
  stackOneAdvantage?: string;
}