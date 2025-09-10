export interface AgentInteraction {
  id: string;
  userId: string;
  sessionId: string;
  timestamp: Date;
  interactionType: 'search' | 'question' | 'glossary_lookup' | 'personality_switch' | 'chop_it_up' | 'competitive_intel' | 'document_access';
  personality: 'standard' | 'jonny_sales';
  content: string;
  response: string;
  context?: {
    dealId?: string;
    accountId?: string;
    competitorId?: string;
    category?: string;
  };
  metadata?: Record<string, any>;
  duration?: number; // in milliseconds
  satisfaction?: number; // 1-5 rating
}

export interface UsageMetrics {
  totalInteractions: number;
  uniqueUsers: number;
  averageSessionDuration: number;
  topInteractionTypes: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  personalityUsage: {
    standard: number;
    jonny_sales: number;
  };
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
}

export interface ROIMetrics {
  userId: string;
  period: 'week' | 'month' | 'quarter';
  agentUsage: {
    totalInteractions: number;
    averageSessionDuration: number;
    topFeatures: string[];
  };
  salesPerformance: {
    dealsWon: number;
    dealVelocity: number; // days to close
    quotaAttainment: number; // percentage
    pipelineValue: number;
    winRate: number; // percentage
  };
  correlationScore: number; // -1 to 1
  improvementMetrics: {
    knowledgeGrowth: number;
    confidenceScore: number;
    objectionHandlingImprovement: number;
  };
}

export interface ABTestConfig {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  status: 'draft' | 'active' | 'paused' | 'completed';
  variants: Array<{
    id: string;
    name: string;
    personality: 'standard' | 'jonny_sales';
    config: Record<string, any>;
    trafficPercentage: number;
  }>;
  metrics: string[]; // which metrics to track
  hypothesis: string;
  successCriteria: string;
}

export interface ABTestResult {
  testId: string;
  variant: string;
  metrics: {
    interactions: number;
    satisfaction: number;
    taskCompletion: number;
    userRetention: number;
    salesImpact?: number;
  };
  significance: number; // statistical significance
  confidence: number; // confidence interval
}

export interface ContentMetrics {
  contentId: string;
  contentType: 'glossary_term' | 'competitive_intel' | 'expert_content' | 'peer_content';
  views: number;
  uniqueViews: number;
  averageTimeSpent: number;
  helpfulnessRating: number;
  shareCount: number;
  bookmarkCount: number;
  lastAccessed: Date;
  topUsers: string[];
}

export interface SystemHealth {
  timestamp: Date;
  responseTime: {
    average: number;
    p95: number;
    p99: number;
  };
  errorRate: number;
  uptime: number;
  activeUsers: number;
  memoryUsage: number;
  cpuUsage: number;
  databaseConnections: number;
}

export interface AnalyticsFilter {
  startDate?: Date;
  endDate?: Date;
  userId?: string;
  personality?: 'standard' | 'jonny_sales';
  interactionType?: string;
  dealId?: string;
  accountId?: string;
}

export interface DashboardMetrics {
  overview: UsageMetrics;
  roi: ROIMetrics[];
  content: ContentMetrics[];
  health: SystemHealth;
  activeTests: ABTestConfig[];
  recentInteractions: AgentInteraction[];
}