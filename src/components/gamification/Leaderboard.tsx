'use client';

import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, TimeFrame } from '@/lib/gamification/types';
import { gamificationService } from '@/lib/gamification/service';

interface LeaderboardProps {
  userId?: string;
  limit?: number;
  showUserRank?: boolean;
}

export function Leaderboard({ userId, limit = 10, showUserRank = true }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [timeframe, setTimeframe] = useState<TimeFrame>(TimeFrame.MONTHLY);
  const [loading, setLoading] = useState(true);
  const [userRank, setUserRank] = useState<LeaderboardEntry | null>(null);

  useEffect(() => {
    loadLeaderboard();
  }, [timeframe, limit]);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const leaderboardData = await gamificationService.getLeaderboard(timeframe, limit);
      setEntries(leaderboardData);
      
      if (userId && showUserRank) {
        const userEntry = leaderboardData.find(entry => entry.userId === userId);
        setUserRank(userEntry || null);
      }
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeframeLabel = (tf: TimeFrame) => {
    switch (tf) {
      case TimeFrame.WEEKLY: return 'This Week';
      case TimeFrame.MONTHLY: return 'This Month';
      case TimeFrame.QUARTERLY: return 'This Quarter';
      case TimeFrame.YEARLY: return 'This Year';
      default: return 'All Time';
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const getXPForTimeframe = (entry: LeaderboardEntry) => {
    switch (timeframe) {
      case TimeFrame.WEEKLY: return entry.weeklyXP;
      case TimeFrame.MONTHLY: return entry.monthlyXP;
      default: return entry.totalXP;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 h-4 bg-gray-200 rounded"></div>
                <div className="w-16 h-4 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Leaderboard</h3>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as TimeFrame)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={TimeFrame.WEEKLY}>Weekly</option>
            <option value={TimeFrame.MONTHLY}>Monthly</option>
            <option value={TimeFrame.QUARTERLY}>Quarterly</option>
            <option value={TimeFrame.YEARLY}>Yearly</option>
          </select>
        </div>
        
        <p className="text-sm text-gray-600">
          Top performers for {getTimeframeLabel(timeframe).toLowerCase()}
        </p>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          {entries.map((entry, index) => (
            <div
              key={entry.userId}
              className={`flex items-center space-x-4 p-3 rounded-lg transition-colors ${
                entry.userId === userId 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex-shrink-0 w-8 text-center">
                <span className="text-lg font-bold text-gray-700">
                  {getRankIcon(entry.rank)}
                </span>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {entry.userName}
                  </p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Level {entry.level}
                  </span>
                </div>
                <div className="flex items-center space-x-4 mt-1">
                  <p className="text-xs text-gray-500">
                    {getXPForTimeframe(entry)} XP
                  </p>
                  {entry.currentStreak > 0 && (
                    <p className="text-xs text-orange-600">
                      🔥 {entry.currentStreak} day streak
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex-shrink-0">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    {getXPForTimeframe(entry).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">XP</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {entries.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No leaderboard data available</p>
          </div>
        )}

        {userRank && !entries.some(e => e.userId === userId) && (
          <div className="mt-6 pt-4 border-t">
            <p className="text-sm text-gray-600 mb-2">Your Position:</p>
            <div className="flex items-center space-x-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex-shrink-0 w-8 text-center">
                <span className="text-lg font-bold text-blue-700">
                  #{userRank.rank}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  {userRank.userName}
                </p>
                <p className="text-xs text-blue-600">
                  {getXPForTimeframe(userRank)} XP • Level {userRank.level}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}