'use client';

import React, { useState } from 'react';
import { PeerContent } from '@/lib/peer-content/types';
import { peerContentService } from '@/lib/peer-content/service';

interface ContentReviewCardProps {
  content: PeerContent;
  onVote?: (contentId: string, voteType: 'upvote' | 'downvote') => void;
  onReview?: (contentId: string, rating: number, feedback: string) => void;
  showReviewForm?: boolean;
}

export function ContentReviewCard({ 
  content, 
  onVote, 
  onReview, 
  showReviewForm = false 
}: ContentReviewCardProps) {
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const upvotes = content.votes.filter(vote => vote.voteType === 'upvote').length;
  const downvotes = content.votes.filter(vote => vote.voteType === 'downvote').length;
  const avgRating = content.reviews.length > 0 
    ? content.reviews.reduce((sum, review) => sum + review.rating, 0) / content.reviews.length 
    : 0;

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    try {
      // In a real app, this would get the current user ID
      const mockUserId = 'user1';
      await peerContentService.voteOnContent(content.id, mockUserId, voteType);
      onVote?.(content.id, voteType);
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // In a real app, this would get the current user ID
      const mockUserId = 'reviewer1';
      await peerContentService.reviewContent(content.id, mockUserId, rating, feedback);
      onReview?.(content.id, rating, feedback);
      setShowReviewModal(false);
      setFeedback('');
      setRating(5);
    } catch (error) {
      console.error('Failed to submit review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      battle_story: '⚔️',
      tactical_tip: '💡',
      industry_insight: '🎯',
      objection_handling: '🛡️',
      competitive_intel: '🔍',
      process_hack: '⚡'
    };
    return icons[type as keyof typeof icons] || '📝';
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{getTypeIcon(content.type)}</span>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{content.title}</h3>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>by {content.authorName}</span>
              <span>•</span>
              <span className="capitalize">{content.authorPerformanceLevel.replace('_', ' ')}</span>
              <span>•</span>
              <span>{content.createdAt.toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(content.status)}`}>
            {content.status.replace('_', ' ')}
          </span>
          {content.isSpotlighted && (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
              ⭐ Spotlighted
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed">{content.content}</p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {content.tags.map(tag => (
          <span
            key={tag}
            className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <span>👀 {content.usageStats.views} views</span>
          <span>📚 {content.usageStats.appliedCount} applied</span>
          <span>✅ {Math.round(content.usageStats.successRate * 100)}% success rate</span>
          {avgRating > 0 && (
            <span>⭐ {avgRating.toFixed(1)} ({content.reviews.length} reviews)</span>
          )}
        </div>
        <div className="text-sm font-medium text-blue-600">
          Impact Score: {content.impactScore}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Voting */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleVote('upvote')}
              className="flex items-center space-x-1 px-3 py-1 rounded-md bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
            >
              <span>👍</span>
              <span>{upvotes}</span>
            </button>
            <button
              onClick={() => handleVote('downvote')}
              className="flex items-center space-x-1 px-3 py-1 rounded-md bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
            >
              <span>👎</span>
              <span>{downvotes}</span>
            </button>
          </div>

          {/* Review Button */}
          {showReviewForm && (
            <button
              onClick={() => setShowReviewModal(true)}
              className="px-3 py-1 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
            >
              📝 Review
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button className="px-3 py-1 rounded-md bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors">
            🔖 Bookmark
          </button>
          <button className="px-3 py-1 rounded-md bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors">
            📤 Share
          </button>
        </div>
      </div>

      {/* Reviews */}
      {content.reviews.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Reviews</h4>
          <div className="space-y-2">
            {content.reviews.slice(0, 3).map(review => (
              <div key={review.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900">{review.reviewerName}</span>
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={`text-sm ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                      >
                        ⭐
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700">{review.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Review Content</h3>
            <form onSubmit={handleSubmitReview}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feedback
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Share your thoughts on this content..."
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}