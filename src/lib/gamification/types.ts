// Gamification system types for AE productivity tracking

export interface UserProgress {
  userId: string;
  totalXP: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date;
  skillLevels: Record<SkillArea, SkillLevel>;
  badges: Badge[];
  achievements: Achievement[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SkillLevel {
  area: SkillArea;
  level: SkillTier;
  xp: number;
  xpToNext: number;
  lastImprovement: Date;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  category: BadgeCategory;
  earnedAt: Date;
  rarity: BadgeRarity;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  xpReward: number;
  unlockedAt: Date;
  category: AchievementCategory;
}

export interface LearningActivity {
  id: string;
  userId: string;
  activityType: ActivityType;
  skillArea: SkillArea;
  xpEarned: number;
  completedAt: Date;
  metadata: Record<string, any>;
}

export interface KnowledgeGap {
  skillArea: SkillArea;
  severity: GapSeverity;
  identifiedAt: Date;
  recommendedActions: LearningRecommendation[];
  progress: number; // 0-100
}

export interface LearningRecommendation {
  id: string;
  title: string;
  description: string;
  estimatedTime: number; // minutes
  priority: RecommendationPriority;
  skillArea: SkillArea;
  activityType: ActivityType;
  metadata: Record<string, any>;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalXP: number;
  level: number;
  currentStreak: number;
  rank: number;
  weeklyXP: number;
  monthlyXP: number;
}

export interface ProgressVisualization {
  userId: string;
  timeframe: TimeFrame;
  xpProgress: XPProgressData[];
  skillProgress: SkillProgressData[];
  streakData: StreakData[];
  achievementTimeline: AchievementTimelineData[];
}

export interface ROICorrelation {
  userId: string;
  learningMetrics: LearningMetrics;
  salesMetrics: SalesMetrics;
  correlationScore: number;
  insights: ROIInsight[];
  period: TimeFrame;
}

// Enums and supporting types

export enum SkillArea {
  PRODUCT_KNOWLEDGE = 'product_knowledge',
  COMPETITIVE_INTELLIGENCE = 'competitive_intelligence',
  OBJECTION_HANDLING = 'objection_handling',
  TECHNICAL_CONCEPTS = 'technical_concepts',
  INDUSTRY_KNOWLEDGE = 'industry_knowledge',
  SALES_METHODOLOGY = 'sales_methodology',
  CUSTOMER_RESEARCH = 'customer_research',
  DEMO_SKILLS = 'demo_skills'
}

export enum SkillTier {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum'
}

export enum ActivityType {
  QUIZ_COMPLETION = 'quiz_completion',
  CHOP_IT_UP_SESSION = 'chop_it_up_session',
  GLOSSARY_LOOKUP = 'glossary_lookup',
  COMPETITIVE_RESEARCH = 'competitive_research',
  PEER_CONTENT_CREATION = 'peer_content_creation',
  EXPERT_CONTENT_CONSUMPTION = 'expert_content_consumption',
  SALES_CALL_ASSISTANCE = 'sales_call_assistance',
  OBJECTION_PRACTICE = 'objection_practice'
}

export enum BadgeCategory {
  LEARNING = 'learning',
  CONSISTENCY = 'consistency',
  EXPERTISE = 'expertise',
  COMMUNITY = 'community',
  ACHIEVEMENT = 'achievement'
}

export enum BadgeRarity {
  COMMON = 'common',
  UNCOMMON = 'uncommon',
  RARE = 'rare',
  EPIC = 'epic',
  LEGENDARY = 'legendary'
}

export enum AchievementCategory {
  MILESTONE = 'milestone',
  STREAK = 'streak',
  MASTERY = 'mastery',
  SOCIAL = 'social',
  SPECIAL = 'special'
}

export enum GapSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum RecommendationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum TimeFrame {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly'
}

// Supporting data structures

export interface XPProgressData {
  date: Date;
  totalXP: number;
  dailyXP: number;
  skillBreakdown: Record<SkillArea, number>;
}

export interface SkillProgressData {
  skillArea: SkillArea;
  currentLevel: SkillTier;
  xpProgress: number;
  xpRequired: number;
  improvementRate: number;
}

export interface StreakData {
  date: Date;
  streakLength: number;
  activityCount: number;
}

export interface AchievementTimelineData {
  date: Date;
  achievement: Achievement;
  xpEarned: number;
}

export interface LearningMetrics {
  totalXP: number;
  activeDays: number;
  averageSessionTime: number;
  skillImprovements: number;
  contentConsumed: number;
  quizzesCompleted: number;
}

export interface SalesMetrics {
  dealsWon: number;
  dealVelocity: number;
  quotaAttainment: number;
  callsCompleted: number;
  proposalsSent: number;
  objectionHandlingSuccess: number;
}

export interface ROIInsight {
  type: 'correlation' | 'improvement' | 'recommendation';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  confidence: number; // 0-100
}

// Configuration types

export interface GamificationConfig {
  xpRates: Record<ActivityType, number>;
  levelThresholds: number[];
  skillLevelThresholds: Record<SkillTier, number>;
  streakBonusMultiplier: number;
  badgeDefinitions: BadgeDefinition[];
  achievementDefinitions: AchievementDefinition[];
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  criteria: BadgeCriteria;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  xpReward: number;
  category: AchievementCategory;
  criteria: AchievementCriteria;
}

export interface BadgeCriteria {
  type: 'xp_threshold' | 'streak_length' | 'skill_mastery' | 'activity_count' | 'special_event';
  value: number;
  skillArea?: SkillArea;
  activityType?: ActivityType;
  timeframe?: TimeFrame;
}

export interface AchievementCriteria {
  type: 'level_reached' | 'streak_milestone' | 'skill_platinum' | 'community_contribution' | 'roi_improvement';
  value: number;
  skillArea?: SkillArea;
  metadata?: Record<string, any>;
}