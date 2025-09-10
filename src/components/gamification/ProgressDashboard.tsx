'use client';

import React, { useState, useEffect } from 'react';
import { UserProgress, SkillArea, SkillTier, TimeFrame } from '@/lib/gamification/types';
import { gamificationService } from '@/lib/gamification/service';

interface ProgressDashboardProps {
  userId: string;
}

export function ProgressDashboard({ userId }: ProgressDashboardProps) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, [userId]);

  const loadProgress = async () => {
    setLoading(true);
    try {
      const userProgress = await gamificationService.getUserProgress(userId);
      setProgress(userProgress);
    } catch (error) {
      console.error('Failed to load progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSkillAreaLabel = (area: SkillArea) => {
    switch (area) {
      case SkillArea.PRODUCT_KNOWLEDGE: return 'Product Knowledge';
      case SkillArea.COMPETITIVE_INTELLIGENCE: return 'Competitive Intelligence';
      case SkillArea.OBJECTION_HANDLING: return 'Objection Handling';
      case SkillArea.TECHNICAL_CONCEPTS: return 'Technical Concepts';
      case SkillArea.INDUSTRY_KNOWLEDGE: return 'Industry Knowledge';
      case SkillArea.SALES_METHODOLOGY: return 'Sales Methodology';
      case SkillArea.CUSTOMER_RESEARCH: return 'Customer Research';
      case SkillArea.DEMO_SKILLS: return 'Demo Skills';
      default: return area;
    }
  };

  const getTierColor = (tier: SkillTier) => {
    switch (tier) {
      case SkillTier.BRONZE: return 'bg-amber-600';
      case SkillTier.SILVER: return 'bg-gray-400';
      case SkillTier.GOLD: return 'bg-yellow-500';
      case SkillTier.PLATINUM: return 'bg-purple-600';
      default: return 'bg-gray-300';
    }
  };

  const getTierTextColor = (tier: SkillTier) => {
    switch (tier) {
      case SkillTier.BRONZE: return 'text-amber-700';
      case SkillTier.SILVER: return 'text-gray-600';
      case SkillTier.GOLD: return 'text-yellow-700';
      case SkillTier.PLATINUM: return 'text-purple-700';
      default: return 'text-gray-600';
    }
  };

  const calculateLevelProgress = (currentXP: number, level: number) => {
    const levelThresholds = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250];
    const currentLevelXP = levelThresholds[level - 1] || 0;
    const nextLevelXP = levelThresholds[level] || currentLevelXP + 500;
    const progressXP = currentXP - currentLevelXP;
    const requiredXP = nextLevelXP - currentLevelXP;
    
    return Math.min(100, (progressXP / requiredXP) * 100);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <p className="text-gray-500">Unable to load progress data</p>
      </div>
    );
  }

  const levelProgress = calculateLevelProgress(progress.totalXP, progress.level);

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Progress</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{progress.level}</div>
            <div className="text-sm text-gray-600">Current Level</div>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${levelProgress}%` }}
                ></div>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {Math.round(levelProgress)}% to Level {progress.level + 1}
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {progress.totalXP.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total XP</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 flex items-center justify-center">
              🔥 {progress.currentStreak}
            </div>
            <div className="text-sm text-gray-600">Day Streak</div>
            <div className="text-xs text-gray-500 mt-1">
              Best: {progress.longestStreak} days
            </div>
          </div>
        </div>
      </div>

      {/* Skill Progress */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Skill Progress</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(progress.skillLevels).map(([area, skillLevel]) => (
            <div key={area} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">
                  {getSkillAreaLabel(area as SkillArea)}
                </h4>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTierColor(skillLevel.level)} text-white`}>
                  {skillLevel.level.toUpperCase()}
                </span>
              </div>
              
              <div className="mb-2">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>{skillLevel.xp} XP</span>
                  <span>{skillLevel.xpToNext} to next level</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${getTierColor(skillLevel.level)}`}
                    style={{ 
                      width: `${skillLevel.xpToNext > 0 ? ((skillLevel.xp / (skillLevel.xp + skillLevel.xpToNext)) * 100) : 100}%` 
                    }}
                  ></div>
                </div>
              </div>
              
              <div className="text-xs text-gray-500">
                Last improved: {new Date(skillLevel.lastImprovement).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Achievements */}
      {progress.achievements.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Achievements</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {progress.achievements.slice(-4).map((achievement) => (
              <div key={achievement.id} className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="text-2xl">🏆</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{achievement.name}</h4>
                  <p className="text-sm text-gray-600">{achievement.description}</p>
                  <p className="text-xs text-yellow-700 mt-1">
                    +{achievement.xpReward} XP • {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Badges */}
      {progress.badges.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Badges</h3>
          
          <div className="flex flex-wrap gap-4">
            {progress.badges.slice(-8).map((badge) => (
              <div key={badge.id} className="flex flex-col items-center p-3 bg-gray-50 rounded-lg min-w-[120px]">
                <div className="text-3xl mb-2">🏅</div>
                <h4 className="font-medium text-sm text-gray-900 text-center">{badge.name}</h4>
                <p className="text-xs text-gray-600 text-center mt-1">{badge.description}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(badge.earnedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}