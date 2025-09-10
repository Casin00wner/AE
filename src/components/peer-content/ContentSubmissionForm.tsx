'use client';

import React, { useState } from 'react';
import { ContentSubmission, ContentType, ContentCategory } from '@/lib/peer-content/types';
import { peerContentService } from '@/lib/peer-content/service';

interface ContentSubmissionFormProps {
  onSubmit?: (content: any) => void;
  onCancel?: () => void;
}

export function ContentSubmissionForm({ onSubmit, onCancel }: ContentSubmissionFormProps) {
  const [submission, setSubmission] = useState<ContentSubmission>({
    title: '',
    content: '',
    type: 'tactical_tip',
    category: 'prospecting',
    tags: [],
    situationContext: '',
    resultsAchieved: '',
    applicableScenarios: []
  });

  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contentTypes: { value: ContentType; label: string; description: string }[] = [
    { value: 'battle_story', label: 'Battle Story', description: 'Real deal experience with lessons learned' },
    { value: 'tactical_tip', label: 'Tactical Tip', description: 'Specific technique that worked in sales situations' },
    { value: 'industry_insight', label: 'Industry Insight', description: 'Vertical-specific knowledge and expertise' },
    { value: 'objection_handling', label: 'Objection Handling', description: 'Proven responses to common objections' },
    { value: 'competitive_intel', label: 'Competitive Intel', description: 'Field intelligence about competitors' },
    { value: 'process_hack', label: 'Process Hack', description: 'Workflow optimization and productivity improvement' }
  ];

  const categories: { value: ContentCategory; label: string }[] = [
    { value: 'prospecting', label: 'Prospecting' },
    { value: 'discovery', label: 'Discovery' },
    { value: 'demo', label: 'Demo' },
    { value: 'objection_handling', label: 'Objection Handling' },
    { value: 'closing', label: 'Closing' },
    { value: 'competitive', label: 'Competitive' },
    { value: 'technical', label: 'Technical' },
    { value: 'industry_specific', label: 'Industry Specific' }
  ];

  const handleAddTag = () => {
    if (tagInput.trim() && !submission.tags.includes(tagInput.trim())) {
      setSubmission(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setSubmission(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // In a real app, this would get the current user ID
      const mockUserId = 'creator1';
      const result = await peerContentService.submitContent(mockUserId, submission);
      onSubmit?.(result);
    } catch (error) {
      console.error('Failed to submit content:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Share Your Sales Wisdom</h2>
        <p className="text-gray-600">
          Help your fellow AEs by sharing what's worked for you in the field. Your battle-tested techniques 
          can make the difference for someone facing a similar challenge.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            id="title"
            required
            value={submission.title}
            onChange={(e) => setSubmission(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Handling the 'We'll Build It Ourselves' Objection"
          />
        </div>

        {/* Type and Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
              Content Type *
            </label>
            <select
              id="type"
              required
              value={submission.type}
              onChange={(e) => setSubmission(prev => ({ ...prev, type: e.target.value as ContentType }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {contentTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {contentTypes.find(t => t.value === submission.type)?.description}
            </p>
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Sales Stage *
            </label>
            <select
              id="category"
              required
              value={submission.category}
              onChange={(e) => setSubmission(prev => ({ ...prev, category: e.target.value as ContentCategory }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content */}
        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
            Your Technique/Story *
          </label>
          <textarea
            id="content"
            required
            rows={6}
            value={submission.content}
            onChange={(e) => setSubmission(prev => ({ ...prev, content: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Share the specific technique, approach, or story. Be detailed about what you did and why it worked..."
          />
        </div>

        {/* Situation Context */}
        <div>
          <label htmlFor="situationContext" className="block text-sm font-medium text-gray-700 mb-2">
            Situation Context
          </label>
          <textarea
            id="situationContext"
            rows={3}
            value={submission.situationContext}
            onChange={(e) => setSubmission(prev => ({ ...prev, situationContext: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What was the specific situation? Deal size, industry, competitor, etc."
          />
        </div>

        {/* Results Achieved */}
        <div>
          <label htmlFor="resultsAchieved" className="block text-sm font-medium text-gray-700 mb-2">
            Results Achieved
          </label>
          <textarea
            id="resultsAchieved"
            rows={2}
            value={submission.resultsAchieved}
            onChange={(e) => setSubmission(prev => ({ ...prev, resultsAchieved: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What happened? Did you close the deal? Advance to next stage? Overcome the objection?"
          />
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {submission.tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Add tags (e.g., workday, enterprise, technical)"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              Add
            </button>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>
      </form>
    </div>
  );
}