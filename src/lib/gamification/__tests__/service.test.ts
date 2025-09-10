import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GamificationService } from '../service';
import { 
  ActivityType, 
  SkillArea, 
  SkillTier, 
  GapSeverity, 
  TimeFrame,
  UserProgress 
} from '../types';
import { gamificationConfig } from '../config';

describe('GamificationService', () => {
  let service: GamificationService;
  const mockUserId = 'test-user-123';

  beforeEach(() => {
    service = new GamificationService(gamificationConfig);
  });

  describe('XP System and Level Management', () => {
    it('should record activity and award XP', async () => {
      const activity = await service.recordActivity(
        mockUserId,
        ActivityType.QUIZ_COMPLETION,
        SkillArea.PRODUCT_KNOWLEDGE,
        { quizScore: 85 }
      );

      expect(activity.userId).toBe(mockUserId);
      expect(activity.activityType).toBe(ActivityType.QUIZ_COMPLETION);
      expect(activity.skillArea).toBe(SkillArea.PRODUCT_KNOWLEDGE);
      expect(activity.xpEarned).toBeGreaterThan(0);
      expect(activity.metadata.quizScore).toBe(85);
    });

    it('should calculate correct XP based on activity type', async () => {
      const quizActivity = await service.recordActivity(
        mockUserId,
        ActivityType.QUIZ_COMPLETION,
        SkillArea.PRODUCT_KNOWLEDGE
      );

      const chopItUpActivity = await service.recordActivity(
        mockUserId,
        ActivityType.CHOP_IT_UP_SESSION,
        SkillArea.OBJECTION_HANDLING
      );

      expect(chopItUpActivity.xpEarned).toBeGreaterThan(quizActivity.xpEarned);
    });

    it('should apply streak bonus correctly', async () => {
      // Mock user progress with existing streak
      const mockProgress: UserProgress = {
        userId: mockUserId,
        totalXP: 500,
        level: 3,
        currentStreak: 5,
        longestStreak: 5,
        lastActivityDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        skillLevels: {},
        badges: [],
        achievements: [],
        createdAt: new Date(),
        updatedAt: new Date()
      } as UserProgress;

      vi.spyOn(service, 'getUserProgress').mockResolvedValue(mockProgress);

      const activity = await service.recordActivity(
        mockUserId,
        ActivityType.QUIZ_COMPLETION,
        SkillArea.PRODUCT_KNOWLEDGE
      );

      const baseXP = gamificationConfig.xpRates[ActivityType.QUIZ_COMPLETION];
      const expectedXP = Math.round(baseXP * (1 + 5 * gamificationConfig.streakBonusMultiplier));
      
      expect(activity.xpEarned).toBe(expectedXP);
    });

    it('should update user progress correctly', async () => {
      const initialProgress = await service.getUserProgress(mockUserId);
      const initialXP = initialProgress.totalXP;

      const activity = await service.recordActivity(
        mockUserId,
        ActivityType.QUIZ_COMPLETION,
        SkillArea.PRODUCT_KNOWLEDGE
      );

      const updatedProgress = await service.getUserProgress(mockUserId);
      
      expect(updatedProgress.totalXP).toBe(initialXP + activity.xpEarned);
      expect(updatedProgress.skillLevels[SkillArea.PRODUCT_KNOWLEDGE].xp).toBeGreaterThan(0);
    });
  });

  describe('Skill Level Management', () => {
    it('should initialize skill levels correctly', async () => {
      const progress = await service.getUserProgress(mockUserId);
      
      Object.values(SkillArea).forEach(area => {
        expect(progress.skillLevels[area]).toBeDefined();
        expect(progress.skillLevels[area].level).toBe(SkillTier.BRONZE);
        expect(progress.skillLevels[area].xp).toBe(0);
      });
    });

    it('should upgrade skill tier when threshold is reached', async () => {
      // Record enough activities to reach Silver tier
      const silverThreshold = gamificationConfig.skillLevelThresholds[SkillTier.SILVER];
      const xpPerActivity = gamificationConfig.xpRates[ActivityType.QUIZ_COMPLETION];
      const activitiesNeeded = Math.ceil(silverThreshold / xpPerActivity);

      for (let i = 0; i < activitiesNeeded; i++) {
        await service.recordActivity(
          mockUserId,
          ActivityType.QUIZ_COMPLETION,
          SkillArea.PRODUCT_KNOWLEDGE
        );
      }

      const progress = await service.getUserProgress(mockUserId);
      expect(progress.skillLevels[SkillArea.PRODUCT_KNOWLEDGE].level).toBe(SkillTier.SILVER);
    });
  });

  describe('Achievement and Badge System', () => {
    it('should award achievements when criteria are met', async () => {
      // Mock progress that meets level achievement criteria
      const mockProgress: UserProgress = {
        userId: mockUserId,
        totalXP: 1000,
        level: 5,
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: new Date(),
        skillLevels: {},
        badges: [],
        achievements: [],
        createdAt: new Date(),
        updatedAt: new Date()
      } as UserProgress;

      vi.spyOn(service, 'getUserProgress').mockResolvedValue(mockProgress);

      const newAchievements = await service.checkAchievements(mockUserId);
      
      expect(newAchievements.length).toBeGreaterThan(0);
      expect(newAchievements.some(a => a.id === 'level_5')).toBe(true);
    });

    it('should award badges when criteria are met', async () => {
      const mockProgress: UserProgress = {
        userId: mockUserId,
        totalXP: 600,
        level: 3,
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: new Date(),
        skillLevels: {},
        badges: [],
        achievements: [],
        createdAt: new Date(),
        updatedAt: new Date()
      } as UserProgress;

      vi.spyOn(service, 'getUserProgress').mockResolvedValue(mockProgress);

      const newBadges = await service.checkBadges(mockUserId);
      
      expect(newBadges.length).toBeGreaterThan(0);
      expect(newBadges.some(b => b.id === 'knowledge_seeker')).toBe(true);
    });

    it('should not award duplicate achievements', async () => {
      const existingAchievement = {
        id: 'level_5',
        name: 'Rising Star',
        description: 'Reach Level 5',
        xpReward: 100,
        unlockedAt: new Date(),
        category: 'milestone' as any
      };

      const mockProgress: UserProgress = {
        userId: mockUserId,
        totalXP: 1000,
        level: 5,
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: new Date(),
        skillLevels: {},
        badges: [],
        achievements: [existingAchievement],
        createdAt: new Date(),
        updatedAt: new Date()
      } as UserProgress;

      vi.spyOn(service, 'getUserProgress').mockResolvedValue(mockProgress);

      const newAchievements = await service.checkAchievements(mockUserId);
      
      expect(newAchievements.some(a => a.id === 'level_5')).toBe(false);
    });
  });

  describe('Knowledge Gap Analysis', () => {
    it('should identify knowledge gaps correctly', async () => {
      const mockProgress: UserProgress = {
        userId: mockUserId,
        totalXP: 100,
        level: 1,
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: new Date(),
        skillLevels: {
          [SkillArea.PRODUCT_KNOWLEDGE]: {
            area: SkillArea.PRODUCT_KNOWLEDGE,
            level: SkillTier.BRONZE,
            xp: 10,
            xpToNext: 190,
            lastImprovement: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) // 15 days ago
          }
        } as any,
        badges: [],
        achievements: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      vi.spyOn(service, 'getUserProgress').mockResolvedValue(mockProgress);

      const gaps = await service.analyzeKnowledgeGaps(mockUserId);
      
      expect(gaps.length).toBeGreaterThan(0);
      expect(gaps[0].skillArea).toBe(SkillArea.PRODUCT_KNOWLEDGE);
      expect(gaps[0].severity).toBe(GapSeverity.CRITICAL);
      expect(gaps[0].recommendedActions.length).toBeGreaterThan(0);
    });

    it('should generate appropriate recommendations for gaps', async () => {
      const gaps = await service.analyzeKnowledgeGaps(mockUserId);
      
      if (gaps.length > 0) {
        const gap = gaps[0];
        expect(gap.recommendedActions.length).toBeGreaterThan(0);
        
        const recommendation = gap.recommendedActions[0];
        expect(recommendation.title).toBeDefined();
        expect(recommendation.description).toBeDefined();
        expect(recommendation.estimatedTime).toBeGreaterThan(0);
        expect(recommendation.skillArea).toBe(gap.skillArea);
      }
    });
  });

  describe('Leaderboard', () => {
    it('should return leaderboard entries', async () => {
      const leaderboard = await service.getLeaderboard(TimeFrame.MONTHLY, 5);
      
      expect(Array.isArray(leaderboard)).toBe(true);
      expect(leaderboard.length).toBeLessThanOrEqual(5);
      
      if (leaderboard.length > 0) {
        const entry = leaderboard[0];
        expect(entry.userId).toBeDefined();
        expect(entry.userName).toBeDefined();
        expect(entry.totalXP).toBeGreaterThanOrEqual(0);
        expect(entry.level).toBeGreaterThanOrEqual(1);
        expect(entry.rank).toBe(1);
      }
    });

    it('should sort leaderboard by XP correctly', async () => {
      const leaderboard = await service.getLeaderboard(TimeFrame.MONTHLY, 10);
      
      for (let i = 1; i < leaderboard.length; i++) {
        expect(leaderboard[i-1].totalXP).toBeGreaterThanOrEqual(leaderboard[i].totalXP);
        expect(leaderboard[i-1].rank).toBeLessThan(leaderboard[i].rank);
      }
    });
  });

  describe('ROI Correlation', () => {
    it('should calculate ROI correlation', async () => {
      const correlation = await service.calculateROICorrelation(mockUserId, TimeFrame.MONTHLY);
      
      expect(correlation.userId).toBe(mockUserId);
      expect(correlation.period).toBe(TimeFrame.MONTHLY);
      expect(correlation.correlationScore).toBeGreaterThanOrEqual(0);
      expect(correlation.correlationScore).toBeLessThanOrEqual(100);
      expect(correlation.learningMetrics).toBeDefined();
      expect(correlation.salesMetrics).toBeDefined();
      expect(Array.isArray(correlation.insights)).toBe(true);
    });

    it('should generate insights based on correlation', async () => {
      const correlation = await service.calculateROICorrelation(mockUserId, TimeFrame.MONTHLY);
      
      correlation.insights.forEach(insight => {
        expect(insight.type).toMatch(/correlation|improvement|recommendation/);
        expect(insight.title).toBeDefined();
        expect(insight.description).toBeDefined();
        expect(insight.impact).toMatch(/low|medium|high/);
        expect(insight.confidence).toBeGreaterThanOrEqual(0);
        expect(insight.confidence).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Progress Visualization', () => {
    it('should return progress visualization data', async () => {
      const visualization = await service.getProgressVisualization(mockUserId, TimeFrame.MONTHLY);
      
      expect(visualization.userId).toBe(mockUserId);
      expect(visualization.timeframe).toBe(TimeFrame.MONTHLY);
      expect(Array.isArray(visualization.xpProgress)).toBe(true);
      expect(Array.isArray(visualization.skillProgress)).toBe(true);
      expect(Array.isArray(visualization.streakData)).toBe(true);
      expect(Array.isArray(visualization.achievementTimeline)).toBe(true);
    });
  });
});