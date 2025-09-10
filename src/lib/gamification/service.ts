import {
  UserProgress,
  SkillLevel,
  Badge,
  Achievement,
  LearningActivity,
  KnowledgeGap,
  LearningRecommendation,
  LeaderboardEntry,
  ProgressVisualization,
  ROICorrelation,
  SkillArea,
  SkillTier,
  ActivityType,
  GapSeverity,
  RecommendationPriority,
  TimeFrame,
  GamificationConfig,
  BadgeDefinition,
  AchievementDefinition,
  LearningMetrics,
  SalesMetrics,
  ROIInsight
} from './types';
import { gamificationConfig } from './config';

export class GamificationService {
  private config: GamificationConfig;

  constructor(config: GamificationConfig = gamificationConfig) {
    this.config = config;
  }

  // XP System and Level Management
  async recordActivity(userId: string, activityType: ActivityType, skillArea: SkillArea, metadata: Record<string, any> = {}): Promise<LearningActivity> {
    const baseXP = this.config.xpRates[activityType] || 10;
    const userProgress = await this.getUserProgress(userId);
    
    // Apply streak bonus
    const streakMultiplier = this.calculateStreakMultiplier(userProgress.currentStreak);
    const xpEarned = Math.round(baseXP * streakMultiplier);

    const activity: LearningActivity = {
      id: this.generateId(),
      userId,
      activityType,
      skillArea,
      xpEarned,
      completedAt: new Date(),
      metadata
    };

    // Update user progress
    await this.updateUserProgress(userId, activity);
    
    // Check for new achievements and badges
    await this.checkAchievements(userId);
    await this.checkBadges(userId);

    return activity;
  }

  async getUserProgress(userId: string): Promise<UserProgress> {
    // In a real implementation, this would fetch from database
    // For now, return mock data or initialize new user
    const mockProgress: UserProgress = {
      userId,
      totalXP: 0,
      level: 1,
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: new Date(),
      skillLevels: this.initializeSkillLevels(),
      badges: [],
      achievements: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return mockProgress;
  }

  async updateUserProgress(userId: string, activity: LearningActivity): Promise<UserProgress> {
    const progress = await this.getUserProgress(userId);
    
    // Update total XP and level
    progress.totalXP += activity.xpEarned;
    progress.level = this.calculateLevel(progress.totalXP);
    
    // Update streak
    progress.currentStreak = this.calculateStreak(progress.lastActivityDate, activity.completedAt);
    progress.longestStreak = Math.max(progress.longestStreak, progress.currentStreak);
    progress.lastActivityDate = activity.completedAt;
    
    // Update skill-specific XP
    const skillLevel = progress.skillLevels[activity.skillArea];
    if (skillLevel) {
      skillLevel.xp += activity.xpEarned;
      skillLevel.level = this.calculateSkillTier(skillLevel.xp);
      skillLevel.xpToNext = this.calculateXPToNextTier(skillLevel.xp, skillLevel.level);
      skillLevel.lastImprovement = activity.completedAt;
    }
    
    progress.updatedAt = new Date();
    
    // In a real implementation, save to database
    return progress;
  }

  // Skill Level Management
  private initializeSkillLevels(): Record<SkillArea, SkillLevel> {
    const skillLevels: Record<SkillArea, SkillLevel> = {} as Record<SkillArea, SkillLevel>;
    
    Object.values(SkillArea).forEach(area => {
      skillLevels[area] = {
        area,
        level: SkillTier.BRONZE,
        xp: 0,
        xpToNext: this.config.skillLevelThresholds[SkillTier.SILVER],
        lastImprovement: new Date()
      };
    });
    
    return skillLevels;
  }

  private calculateLevel(totalXP: number): number {
    for (let i = this.config.levelThresholds.length - 1; i >= 0; i--) {
      if (totalXP >= this.config.levelThresholds[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  private calculateSkillTier(xp: number): SkillTier {
    if (xp >= this.config.skillLevelThresholds[SkillTier.PLATINUM]) return SkillTier.PLATINUM;
    if (xp >= this.config.skillLevelThresholds[SkillTier.GOLD]) return SkillTier.GOLD;
    if (xp >= this.config.skillLevelThresholds[SkillTier.SILVER]) return SkillTier.SILVER;
    return SkillTier.BRONZE;
  }

  private calculateXPToNextTier(currentXP: number, currentTier: SkillTier): number {
    const tierOrder = [SkillTier.BRONZE, SkillTier.SILVER, SkillTier.GOLD, SkillTier.PLATINUM];
    const currentIndex = tierOrder.indexOf(currentTier);
    
    if (currentIndex === tierOrder.length - 1) return 0; // Already at max tier
    
    const nextTier = tierOrder[currentIndex + 1];
    return this.config.skillLevelThresholds[nextTier] - currentXP;
  }

  // Streak Calculation
  private calculateStreak(lastActivity: Date, currentActivity: Date): number {
    const daysDiff = Math.floor((currentActivity.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 1) {
      return 1; // Continue or start streak
    } else {
      return 0; // Streak broken
    }
  }

  private calculateStreakMultiplier(streakLength: number): number {
    return 1 + (streakLength * this.config.streakBonusMultiplier);
  }

  // Achievement and Badge System
  async checkAchievements(userId: string): Promise<Achievement[]> {
    const progress = await this.getUserProgress(userId);
    const newAchievements: Achievement[] = [];

    for (const achievementDef of this.config.achievementDefinitions) {
      if (this.hasAchievement(progress, achievementDef.id)) continue;

      if (this.meetsAchievementCriteria(progress, achievementDef)) {
        const achievement: Achievement = {
          id: achievementDef.id,
          name: achievementDef.name,
          description: achievementDef.description,
          xpReward: achievementDef.xpReward,
          unlockedAt: new Date(),
          category: achievementDef.category
        };

        newAchievements.push(achievement);
        progress.achievements.push(achievement);
        progress.totalXP += achievement.xpReward;
      }
    }

    return newAchievements;
  }

  async checkBadges(userId: string): Promise<Badge[]> {
    const progress = await this.getUserProgress(userId);
    const newBadges: Badge[] = [];

    for (const badgeDef of this.config.badgeDefinitions) {
      if (this.hasBadge(progress, badgeDef.id)) continue;

      if (this.meetsBadgeCriteria(progress, badgeDef)) {
        const badge: Badge = {
          id: badgeDef.id,
          name: badgeDef.name,
          description: badgeDef.description,
          iconUrl: badgeDef.iconUrl,
          category: badgeDef.category,
          earnedAt: new Date(),
          rarity: badgeDef.rarity
        };

        newBadges.push(badge);
        progress.badges.push(badge);
      }
    }

    return newBadges;
  }

  private hasAchievement(progress: UserProgress, achievementId: string): boolean {
    return progress.achievements.some(a => a.id === achievementId);
  }

  private hasBadge(progress: UserProgress, badgeId: string): boolean {
    return progress.badges.some(b => b.id === badgeId);
  }

  private meetsAchievementCriteria(progress: UserProgress, achievementDef: AchievementDefinition): boolean {
    const { criteria } = achievementDef;
    
    switch (criteria.type) {
      case 'level_reached':
        return progress.level >= criteria.value;
      case 'streak_milestone':
        return progress.longestStreak >= criteria.value;
      case 'skill_platinum':
        if (!criteria.skillArea) return false;
        const skillLevel = progress.skillLevels[criteria.skillArea];
        return skillLevel?.level === SkillTier.PLATINUM;
      default:
        return false;
    }
  }

  private meetsBadgeCriteria(progress: UserProgress, badgeDef: BadgeDefinition): boolean {
    const { criteria } = badgeDef;
    
    switch (criteria.type) {
      case 'xp_threshold':
        return progress.totalXP >= criteria.value;
      case 'streak_length':
        return progress.currentStreak >= criteria.value;
      case 'skill_mastery':
        if (!criteria.skillArea) return false;
        const skillLevel = progress.skillLevels[criteria.skillArea];
        return skillLevel?.level === SkillTier.PLATINUM;
      default:
        return false;
    }
  }

  // Knowledge Gap Analysis
  async analyzeKnowledgeGaps(userId: string): Promise<KnowledgeGap[]> {
    const progress = await this.getUserProgress(userId);
    const gaps: KnowledgeGap[] = [];

    // Analyze each skill area for gaps
    Object.entries(progress.skillLevels).forEach(([area, skillLevel]) => {
      const skillArea = area as SkillArea;
      const severity = this.calculateGapSeverity(skillLevel);
      
      if (severity !== GapSeverity.LOW) {
        gaps.push({
          skillArea,
          severity,
          identifiedAt: new Date(),
          recommendedActions: this.generateRecommendations(skillArea, severity),
          progress: this.calculateGapProgress(skillLevel)
        });
      }
    });

    return gaps;
  }

  private calculateGapSeverity(skillLevel: SkillLevel): GapSeverity {
    const daysSinceImprovement = Math.floor((Date.now() - skillLevel.lastImprovement.getTime()) / (1000 * 60 * 60 * 24));
    
    if (skillLevel.level === SkillTier.BRONZE && daysSinceImprovement > 14) {
      return GapSeverity.CRITICAL;
    } else if (skillLevel.level === SkillTier.BRONZE && daysSinceImprovement > 7) {
      return GapSeverity.HIGH;
    } else if (skillLevel.level === SkillTier.SILVER && daysSinceImprovement > 21) {
      return GapSeverity.MEDIUM;
    }
    
    return GapSeverity.LOW;
  }

  private generateRecommendations(skillArea: SkillArea, severity: GapSeverity): LearningRecommendation[] {
    const recommendations: LearningRecommendation[] = [];
    
    // Generate skill-specific recommendations
    switch (skillArea) {
      case SkillArea.PRODUCT_KNOWLEDGE:
        recommendations.push({
          id: this.generateId(),
          title: 'Complete Product Knowledge Quiz',
          description: 'Test your understanding of core product features and benefits',
          estimatedTime: 15,
          priority: severity === GapSeverity.CRITICAL ? RecommendationPriority.URGENT : RecommendationPriority.HIGH,
          skillArea,
          activityType: ActivityType.QUIZ_COMPLETION,
          metadata: { quizType: 'product_basics' }
        });
        break;
      case SkillArea.COMPETITIVE_INTELLIGENCE:
        recommendations.push({
          id: this.generateId(),
          title: 'Review Latest Competitive Analysis',
          description: 'Study recent competitive intelligence and market positioning',
          estimatedTime: 20,
          priority: RecommendationPriority.HIGH,
          skillArea,
          activityType: ActivityType.COMPETITIVE_RESEARCH,
          metadata: { focus: 'recent_updates' }
        });
        break;
      case SkillArea.OBJECTION_HANDLING:
        recommendations.push({
          id: this.generateId(),
          title: 'Practice Objection Scenarios',
          description: 'Role-play common objections with AI coaching',
          estimatedTime: 25,
          priority: RecommendationPriority.HIGH,
          skillArea,
          activityType: ActivityType.OBJECTION_PRACTICE,
          metadata: { scenarios: ['pricing', 'competition', 'timing'] }
        });
        break;
    }
    
    return recommendations;
  }

  private calculateGapProgress(skillLevel: SkillLevel): number {
    const totalXPForTier = this.config.skillLevelThresholds[skillLevel.level];
    return Math.min(100, (skillLevel.xp / totalXPForTier) * 100);
  }

  // Leaderboards
  async getLeaderboard(timeframe: TimeFrame = TimeFrame.MONTHLY, limit: number = 10): Promise<LeaderboardEntry[]> {
    // In a real implementation, this would query the database
    // For now, return mock data
    const mockEntries: LeaderboardEntry[] = [
      {
        userId: 'user1',
        userName: 'Sarah Chen',
        totalXP: 2450,
        level: 8,
        currentStreak: 12,
        rank: 1,
        weeklyXP: 340,
        monthlyXP: 1200
      },
      {
        userId: 'user2',
        userName: 'Mike Rodriguez',
        totalXP: 2100,
        level: 7,
        currentStreak: 8,
        rank: 2,
        weeklyXP: 280,
        monthlyXP: 980
      }
    ];

    return mockEntries.slice(0, limit);
  }

  // Progress Visualization
  async getProgressVisualization(userId: string, timeframe: TimeFrame): Promise<ProgressVisualization> {
    // In a real implementation, this would aggregate historical data
    const mockVisualization: ProgressVisualization = {
      userId,
      timeframe,
      xpProgress: [],
      skillProgress: [],
      streakData: [],
      achievementTimeline: []
    };

    return mockVisualization;
  }

  // ROI Correlation
  async calculateROICorrelation(userId: string, period: TimeFrame): Promise<ROICorrelation> {
    const learningMetrics = await this.getLearningMetrics(userId, period);
    const salesMetrics = await this.getSalesMetrics(userId, period);
    
    const correlationScore = this.calculateCorrelationScore(learningMetrics, salesMetrics);
    const insights = this.generateROIInsights(learningMetrics, salesMetrics, correlationScore);

    return {
      userId,
      learningMetrics,
      salesMetrics,
      correlationScore,
      insights,
      period
    };
  }

  private async getLearningMetrics(userId: string, period: TimeFrame): Promise<LearningMetrics> {
    // Mock implementation - would query actual data
    return {
      totalXP: 1500,
      activeDays: 22,
      averageSessionTime: 18,
      skillImprovements: 5,
      contentConsumed: 45,
      quizzesCompleted: 12
    };
  }

  private async getSalesMetrics(userId: string, period: TimeFrame): Promise<SalesMetrics> {
    // Mock implementation - would integrate with CRM
    return {
      dealsWon: 3,
      dealVelocity: 28,
      quotaAttainment: 85,
      callsCompleted: 45,
      proposalsSent: 8,
      objectionHandlingSuccess: 78
    };
  }

  private calculateCorrelationScore(learning: LearningMetrics, sales: SalesMetrics): number {
    // Simplified correlation calculation
    const learningScore = (learning.totalXP / 100) + (learning.activeDays * 2) + learning.skillImprovements;
    const salesScore = (sales.dealsWon * 10) + (sales.quotaAttainment / 10) + (sales.objectionHandlingSuccess / 10);
    
    return Math.min(100, (learningScore / salesScore) * 50);
  }

  private generateROIInsights(learning: LearningMetrics, sales: SalesMetrics, correlation: number): ROIInsight[] {
    const insights: ROIInsight[] = [];

    if (correlation > 70) {
      insights.push({
        type: 'correlation',
        title: 'Strong Learning-Performance Correlation',
        description: 'Your learning activities show strong correlation with sales performance improvements.',
        impact: 'high',
        confidence: correlation
      });
    }

    if (learning.activeDays > 20 && sales.objectionHandlingSuccess > 75) {
      insights.push({
        type: 'improvement',
        title: 'Objection Handling Improvement',
        description: 'Consistent learning has improved your objection handling success rate.',
        impact: 'medium',
        confidence: 85
      });
    }

    return insights;
  }

  // Utility methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

export const gamificationService = new GamificationService();