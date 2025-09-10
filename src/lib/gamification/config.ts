import {
  GamificationConfig,
  ActivityType,
  SkillTier,
  BadgeDefinition,
  AchievementDefinition,
  BadgeCategory,
  BadgeRarity,
  AchievementCategory,
  SkillArea
} from './types';

export const gamificationConfig: GamificationConfig = {
  // XP rates for different activities
  xpRates: {
    [ActivityType.QUIZ_COMPLETION]: 25,
    [ActivityType.CHOP_IT_UP_SESSION]: 50,
    [ActivityType.GLOSSARY_LOOKUP]: 5,
    [ActivityType.COMPETITIVE_RESEARCH]: 30,
    [ActivityType.PEER_CONTENT_CREATION]: 100,
    [ActivityType.EXPERT_CONTENT_CONSUMPTION]: 15,
    [ActivityType.SALES_CALL_ASSISTANCE]: 40,
    [ActivityType.OBJECTION_PRACTICE]: 35
  },

  // Level thresholds (XP required for each level)
  levelThresholds: [
    0,     // Level 1
    100,   // Level 2
    250,   // Level 3
    450,   // Level 4
    700,   // Level 5
    1000,  // Level 6
    1350,  // Level 7
    1750,  // Level 8
    2200,  // Level 9
    2700,  // Level 10
    3250,  // Level 11
    3850,  // Level 12
    4500,  // Level 13
    5200,  // Level 14
    5950,  // Level 15
    6750,  // Level 16
    7600,  // Level 17
    8500,  // Level 18
    9450,  // Level 19
    10450  // Level 20
  ],

  // Skill level thresholds
  skillLevelThresholds: {
    [SkillTier.BRONZE]: 0,
    [SkillTier.SILVER]: 200,
    [SkillTier.GOLD]: 500,
    [SkillTier.PLATINUM]: 1000
  },

  // Streak bonus multiplier (per day)
  streakBonusMultiplier: 0.1,

  // Badge definitions
  badgeDefinitions: [
    // Learning Badges
    {
      id: 'first_steps',
      name: 'First Steps',
      description: 'Complete your first learning activity',
      iconUrl: '/badges/first-steps.svg',
      category: BadgeCategory.LEARNING,
      rarity: BadgeRarity.COMMON,
      criteria: {
        type: 'xp_threshold',
        value: 1
      }
    },
    {
      id: 'knowledge_seeker',
      name: 'Knowledge Seeker',
      description: 'Earn 500 XP through learning activities',
      iconUrl: '/badges/knowledge-seeker.svg',
      category: BadgeCategory.LEARNING,
      rarity: BadgeRarity.UNCOMMON,
      criteria: {
        type: 'xp_threshold',
        value: 500
      }
    },
    {
      id: 'wisdom_keeper',
      name: 'Wisdom Keeper',
      description: 'Earn 2000 XP through learning activities',
      iconUrl: '/badges/wisdom-keeper.svg',
      category: BadgeCategory.LEARNING,
      rarity: BadgeRarity.RARE,
      criteria: {
        type: 'xp_threshold',
        value: 2000
      }
    },

    // Consistency Badges
    {
      id: 'daily_learner',
      name: 'Daily Learner',
      description: 'Maintain a 7-day learning streak',
      iconUrl: '/badges/daily-learner.svg',
      category: BadgeCategory.CONSISTENCY,
      rarity: BadgeRarity.UNCOMMON,
      criteria: {
        type: 'streak_length',
        value: 7
      }
    },
    {
      id: 'dedicated_student',
      name: 'Dedicated Student',
      description: 'Maintain a 30-day learning streak',
      iconUrl: '/badges/dedicated-student.svg',
      category: BadgeCategory.CONSISTENCY,
      rarity: BadgeRarity.RARE,
      criteria: {
        type: 'streak_length',
        value: 30
      }
    },
    {
      id: 'learning_legend',
      name: 'Learning Legend',
      description: 'Maintain a 100-day learning streak',
      iconUrl: '/badges/learning-legend.svg',
      category: BadgeCategory.CONSISTENCY,
      rarity: BadgeRarity.LEGENDARY,
      criteria: {
        type: 'streak_length',
        value: 100
      }
    },

    // Expertise Badges
    {
      id: 'product_expert',
      name: 'Product Expert',
      description: 'Achieve Platinum level in Product Knowledge',
      iconUrl: '/badges/product-expert.svg',
      category: BadgeCategory.EXPERTISE,
      rarity: BadgeRarity.EPIC,
      criteria: {
        type: 'skill_mastery',
        value: 1,
        skillArea: SkillArea.PRODUCT_KNOWLEDGE
      }
    },
    {
      id: 'competitive_analyst',
      name: 'Competitive Analyst',
      description: 'Achieve Platinum level in Competitive Intelligence',
      iconUrl: '/badges/competitive-analyst.svg',
      category: BadgeCategory.EXPERTISE,
      rarity: BadgeRarity.EPIC,
      criteria: {
        type: 'skill_mastery',
        value: 1,
        skillArea: SkillArea.COMPETITIVE_INTELLIGENCE
      }
    },
    {
      id: 'objection_master',
      name: 'Objection Master',
      description: 'Achieve Platinum level in Objection Handling',
      iconUrl: '/badges/objection-master.svg',
      category: BadgeCategory.EXPERTISE,
      rarity: BadgeRarity.EPIC,
      criteria: {
        type: 'skill_mastery',
        value: 1,
        skillArea: SkillArea.OBJECTION_HANDLING
      }
    },
    {
      id: 'technical_guru',
      name: 'Technical Guru',
      description: 'Achieve Platinum level in Technical Concepts',
      iconUrl: '/badges/technical-guru.svg',
      category: BadgeCategory.EXPERTISE,
      rarity: BadgeRarity.EPIC,
      criteria: {
        type: 'skill_mastery',
        value: 1,
        skillArea: SkillArea.TECHNICAL_CONCEPTS
      }
    },

    // Community Badges
    {
      id: 'helpful_peer',
      name: 'Helpful Peer',
      description: 'Create your first piece of peer content',
      iconUrl: '/badges/helpful-peer.svg',
      category: BadgeCategory.COMMUNITY,
      rarity: BadgeRarity.UNCOMMON,
      criteria: {
        type: 'activity_count',
        value: 1,
        activityType: ActivityType.PEER_CONTENT_CREATION
      }
    },
    {
      id: 'content_creator',
      name: 'Content Creator',
      description: 'Create 10 pieces of peer content',
      iconUrl: '/badges/content-creator.svg',
      category: BadgeCategory.COMMUNITY,
      rarity: BadgeRarity.RARE,
      criteria: {
        type: 'activity_count',
        value: 10,
        activityType: ActivityType.PEER_CONTENT_CREATION
      }
    }
  ],

  // Achievement definitions
  achievementDefinitions: [
    // Milestone Achievements
    {
      id: 'level_5',
      name: 'Rising Star',
      description: 'Reach Level 5',
      xpReward: 100,
      category: AchievementCategory.MILESTONE,
      criteria: {
        type: 'level_reached',
        value: 5
      }
    },
    {
      id: 'level_10',
      name: 'Sales Professional',
      description: 'Reach Level 10',
      xpReward: 250,
      category: AchievementCategory.MILESTONE,
      criteria: {
        type: 'level_reached',
        value: 10
      }
    },
    {
      id: 'level_15',
      name: 'Sales Expert',
      description: 'Reach Level 15',
      xpReward: 500,
      category: AchievementCategory.MILESTONE,
      criteria: {
        type: 'level_reached',
        value: 15
      }
    },
    {
      id: 'level_20',
      name: 'Sales Master',
      description: 'Reach Level 20',
      xpReward: 1000,
      category: AchievementCategory.MILESTONE,
      criteria: {
        type: 'level_reached',
        value: 20
      }
    },

    // Streak Achievements
    {
      id: 'streak_week',
      name: 'Week Warrior',
      description: 'Maintain a 7-day learning streak',
      xpReward: 75,
      category: AchievementCategory.STREAK,
      criteria: {
        type: 'streak_milestone',
        value: 7
      }
    },
    {
      id: 'streak_month',
      name: 'Monthly Master',
      description: 'Maintain a 30-day learning streak',
      xpReward: 300,
      category: AchievementCategory.STREAK,
      criteria: {
        type: 'streak_milestone',
        value: 30
      }
    },
    {
      id: 'streak_quarter',
      name: 'Quarterly Champion',
      description: 'Maintain a 90-day learning streak',
      xpReward: 750,
      category: AchievementCategory.STREAK,
      criteria: {
        type: 'streak_milestone',
        value: 90
      }
    },

    // Mastery Achievements
    {
      id: 'product_mastery',
      name: 'Product Knowledge Master',
      description: 'Achieve Platinum level in Product Knowledge',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.PRODUCT_KNOWLEDGE
      }
    },
    {
      id: 'competitive_mastery',
      name: 'Competitive Intelligence Master',
      description: 'Achieve Platinum level in Competitive Intelligence',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.COMPETITIVE_INTELLIGENCE
      }
    },
    {
      id: 'objection_mastery',
      name: 'Objection Handling Master',
      description: 'Achieve Platinum level in Objection Handling',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.OBJECTION_HANDLING
      }
    },
    {
      id: 'technical_mastery',
      name: 'Technical Concepts Master',
      description: 'Achieve Platinum level in Technical Concepts',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.TECHNICAL_CONCEPTS
      }
    },
    {
      id: 'industry_mastery',
      name: 'Industry Knowledge Master',
      description: 'Achieve Platinum level in Industry Knowledge',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.INDUSTRY_KNOWLEDGE
      }
    },
    {
      id: 'sales_methodology_mastery',
      name: 'Sales Methodology Master',
      description: 'Achieve Platinum level in Sales Methodology',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.SALES_METHODOLOGY
      }
    },
    {
      id: 'customer_research_mastery',
      name: 'Customer Research Master',
      description: 'Achieve Platinum level in Customer Research',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.CUSTOMER_RESEARCH
      }
    },
    {
      id: 'demo_mastery',
      name: 'Demo Skills Master',
      description: 'Achieve Platinum level in Demo Skills',
      xpReward: 400,
      category: AchievementCategory.MASTERY,
      criteria: {
        type: 'skill_platinum',
        value: 1,
        skillArea: SkillArea.DEMO_SKILLS
      }
    },

    // Special Achievements
    {
      id: 'all_skills_gold',
      name: 'Golden Professional',
      description: 'Achieve Gold level in all skill areas',
      xpReward: 1000,
      category: AchievementCategory.SPECIAL,
      criteria: {
        type: 'skill_platinum', // This would need custom logic
        value: 8 // All 8 skill areas
      }
    },
    {
      id: 'all_skills_platinum',
      name: 'Platinum Elite',
      description: 'Achieve Platinum level in all skill areas',
      xpReward: 2500,
      category: AchievementCategory.SPECIAL,
      criteria: {
        type: 'skill_platinum',
        value: 8 // All 8 skill areas
      }
    }
  ]
};