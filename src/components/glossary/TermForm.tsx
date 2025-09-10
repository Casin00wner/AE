'use client';

import { useState, useEffect } from 'react';
import { GlossaryTerm, CreateTermRequest, UpdateTermRequest } from '@/lib/glossary/types';

interface TermFormProps {
  term?: GlossaryTerm;
  onSubmit: (data: CreateTermRequest | UpdateTermRequest) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TermForm({ term, onSubmit, onCancel, isLoading = false }: TermFormProps) {
  const [formData, setFormData] = useState({
    term: '',
    definition: '',
    category: '',
    tags: '',
    salesContext: '',
    usageExamples: '',
    relatedTerms: '',
    competitiveInfo: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (term) {
      setFormData({
        term: term.term,
        definition: term.definition,
        category: term.category || '',
        tags: term.tags.join(', '),
        salesContext: term.salesContext || '',
        usageExamples: term.usageExamples.join('\n'),
        relatedTerms: term.relatedTerms.join(', '),
        competitiveInfo: term.competitiveInfo || ''
      });
    }
  }, [term]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.term.trim()) {
      newErrors.term = 'Term is required';
    } else if (formData.term.length > 200) {
      newErrors.term = 'Term must be 200 characters or less';
    }

    if (!formData.definition.trim()) {
      newErrors.definition = 'Definition is required';
    } else if (formData.definition.length > 2000) {
      newErrors.definition = 'Definition must be 2000 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData = {
      term: formData.term.trim(),
      definition: formData.definition.trim(),
      category: formData.category.trim() || undefined,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
      salesContext: formData.salesContext.trim() || undefined,
      usageExamples: formData.usageExamples ? formData.usageExamples.split('\n').map(ex => ex.trim()).filter(Boolean) : [],
      relatedTerms: formData.relatedTerms ? formData.relatedTerms.split(',').map(term => term.trim()).filter(Boolean) : [],
      competitiveInfo: formData.competitiveInfo.trim() || undefined
    };

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="term" className="block text-sm font-medium text-gray-700 mb-1">
          Term *
        </label>
        <input
          type="text"
          id="term"
          name="term"
          value={formData.term}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.term ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter the term"
        />
        {errors.term && <p className="mt-1 text-sm text-red-600">{errors.term}</p>}
      </div>

      <div>
        <label htmlFor="definition" className="block text-sm font-medium text-gray-700 mb-1">
          Definition *
        </label>
        <textarea
          id="definition"
          name="definition"
          value={formData.definition}
          onChange={handleChange}
          rows={4}
          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.definition ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter the definition"
        />
        {errors.definition && <p className="mt-1 text-sm text-red-600">{errors.definition}</p>}
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <input
          type="text"
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="e.g., Integration, API, Sales Process"
        />
      </div>

      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
          Tags
        </label>
        <input
          type="text"
          id="tags"
          name="tags"
          value={formData.tags}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Comma-separated tags (e.g., technical, competitive, workflow)"
        />
        <p className="mt-1 text-sm text-gray-500">Separate multiple tags with commas</p>
      </div>

      <div>
        <label htmlFor="salesContext" className="block text-sm font-medium text-gray-700 mb-1">
          Sales Context
        </label>
        <textarea
          id="salesContext"
          name="salesContext"
          value={formData.salesContext}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="How this term is used in sales situations"
        />
      </div>

      <div>
        <label htmlFor="usageExamples" className="block text-sm font-medium text-gray-700 mb-1">
          Usage Examples
        </label>
        <textarea
          id="usageExamples"
          name="usageExamples"
          value={formData.usageExamples}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="One example per line"
        />
        <p className="mt-1 text-sm text-gray-500">Enter one example per line</p>
      </div>

      <div>
        <label htmlFor="relatedTerms" className="block text-sm font-medium text-gray-700 mb-1">
          Related Terms
        </label>
        <input
          type="text"
          id="relatedTerms"
          name="relatedTerms"
          value={formData.relatedTerms}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Comma-separated related terms"
        />
        <p className="mt-1 text-sm text-gray-500">Separate multiple terms with commas</p>
      </div>

      <div>
        <label htmlFor="competitiveInfo" className="block text-sm font-medium text-gray-700 mb-1">
          Competitive Information
        </label>
        <textarea
          id="competitiveInfo"
          name="competitiveInfo"
          value={formData.competitiveInfo}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Competitive positioning or comparison information"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Saving...' : term ? 'Update Term' : 'Create Term'}
        </button>
      </div>
    </form>
  );
}