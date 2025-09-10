'use client';

import { useState, useEffect } from 'react';
import { GlossaryTerm, SearchResult } from '@/lib/glossary/types';
import { StackOneContextService, StackOneContext } from '@/lib/glossary/stackone-context';
import { PersonalityResponse } from '@/lib/personality/types';

interface StackOneGlossaryAssistantProps {
  onTermSelect?: (term: GlossaryTerm) => void;
  initialContext?: Partial<StackOneContext>;
  personalityType?: 'standard' | 'jonny_sales';
}

export function StackOneGlossaryAssistant({
  onTermSelect,
  initialContext = {},
  personalityType = 'standard'
}: StackOneGlossaryAssistantProps) {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<GlossaryTerm | null>(null);
  const [contextualResponse, setContextualResponse] = useState<PersonalityResponse | null>(null);
  const [context, setContext] = useState<StackOneContext>(initialContext);
  const [isLoading, setIsLoading] = useState(false);
  const [showContextForm, setShowContextForm] = useState(false);

  const contextService = new StackOneContextService();

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/glossary/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
      }
    } catch (error) {
      console.error('Error searching terms:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTermSelect = (term: GlossaryTerm) => {
    setSelectedTerm(term);
    
    // Generate contextual response
    const response = contextService.generateContextualResponse(term, context, personalityType);
    setContextualResponse(response);
    
    onTermSelect?.(term);
  };

  const handleObjectionInput = (objection: string) => {
    if (!objection.trim()) return;

    const response = contextService.handleTechnicalObjection(objection, context, personalityType);
    setContextualResponse(response);
  };

  const updateContext = (updates: Partial<StackOneContext>) => {
    const newContext = { ...context, ...updates };
    setContext(newContext);
    
    // Regenerate response if we have a selected term
    if (selectedTerm) {
      const response = contextService.generateContextualResponse(selectedTerm, newContext, personalityType);
      setContextualResponse(response);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      handleSearch(query);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query]);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          StackOne Sales Assistant
        </h1>
        <p className="text-gray-600">
          Get context-aware guidance with {personalityType === 'jonny_sales' ? 'Jonny Sales' : 'Standard Agent'}
        </p>
      </div>

      {/* Context Configuration */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Sales Context</h3>
          <button
            onClick={() => setShowContextForm(!showContextForm)}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {showContextForm ? 'Hide' : 'Configure'}
          </button>
        </div>

        {showContextForm && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Size
              </label>
              <select
                value={context.customerSize || ''}
                onChange={(e) => updateContext({ customerSize: e.target.value as any })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">Select size</option>
                <option value="startup">Startup</option>
                <option value="smb">SMB</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Industry
              </label>
              <input
                type="text"
                value={context.customerIndustry || ''}
                onChange={(e) => updateContext({ customerIndustry: e.target.value })}
                placeholder="e.g., Fintech, Healthcare"
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Competitor Mentioned
              </label>
              <input
                type="text"
                value={context.competitorMentioned || ''}
                onChange={(e) => updateContext({ competitorMentioned: e.target.value })}
                placeholder="e.g., Zapier, MuleSoft"
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deal Stage
              </label>
              <select
                value={context.dealStage || ''}
                onChange={(e) => updateContext({ dealStage: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">Select stage</option>
                <option value="discovery">Discovery</option>
                <option value="technical-evaluation">Technical Evaluation</option>
                <option value="negotiation">Negotiation</option>
                <option value="closing">Closing</option>
              </select>
            </div>

            <div className="col-span-2">
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={context.aiAgentUseCase || false}
                    onChange={(e) => updateContext({ aiAgentUseCase: e.target.checked })}
                    className="mr-2"
                  />
                  AI Agent Use Case
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={context.workdayCustomer || false}
                    onChange={(e) => updateContext({ workdayCustomer: e.target.checked })}
                    className="mr-2"
                  />
                  Workday Customer
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={context.technicalEvaluation || false}
                    onChange={(e) => updateContext({ technicalEvaluation: e.target.checked })}
                    className="mr-2"
                  />
                  Technical Evaluation
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search Interface */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Glossary Terms
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for terms like 'Unified API', 'Workday', 'Context-Aware Agent'..."
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Search Results */}
        {isLoading && (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        )}

        {searchResults.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Search Results</h3>
            <div className="grid gap-2">
              {searchResults.map((result) => (
                <button
                  key={result.term.id}
                  onClick={() => handleTermSelect(result.term)}
                  className="text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="font-medium text-blue-600">{result.term.term}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {result.term.definition.substring(0, 150)}...
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Category: {result.term.category || 'Uncategorized'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Objection Handling */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Handle Technical Objections</h3>
        <div>
          <input
            type="text"
            placeholder="Enter a customer objection (e.g., 'We can build this ourselves')"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleObjectionInput(e.currentTarget.value);
                e.currentTarget.value = '';
              }
            }}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">
            Press Enter to get a contextual response
          </p>
        </div>
      </div>

      {/* Contextual Response */}
      {contextualResponse && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              {personalityType === 'jonny_sales' ? 'Jonny Sales' : 'Standard Agent'} Response
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Confidence:</span>
              <span className="text-sm font-medium">{contextualResponse.confidence}%</span>
            </div>
          </div>

          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-gray-800">
              {contextualResponse.content}
            </div>
          </div>

          {contextualResponse.suggestions && contextualResponse.suggestions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Suggestions:</h4>
              <ul className="list-disc list-inside space-y-1">
                {contextualResponse.suggestions.map((suggestion, index) => (
                  <li key={index} className="text-sm text-gray-600">{suggestion}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Selected Term Details */}
      {selectedTerm && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-xl font-bold text-blue-900 mb-2">{selectedTerm.term}</h3>
          <p className="text-blue-800 mb-4">{selectedTerm.definition}</p>
          
          {selectedTerm.usageExamples && selectedTerm.usageExamples.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-blue-900 mb-2">Usage Examples:</h4>
              <ul className="list-disc list-inside space-y-1">
                {selectedTerm.usageExamples.map((example, index) => (
                  <li key={index} className="text-blue-700 text-sm">{example}</li>
                ))}
              </ul>
            </div>
          )}

          {selectedTerm.relatedTerms && selectedTerm.relatedTerms.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-blue-900 mb-2">Related Terms:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedTerm.relatedTerms.map((relatedTerm, index) => (
                  <span
                    key={index}
                    className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm"
                  >
                    {relatedTerm}
                  </span>
                ))}
              </div>
            </div>
          )}

          {selectedTerm.competitiveInfo && (
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">Competitive Intelligence:</h4>
              <p className="text-blue-700 text-sm">{selectedTerm.competitiveInfo}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}