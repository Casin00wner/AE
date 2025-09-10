'use client';

import { useState, useEffect, useRef } from 'react';
import { SearchResult, AutoCompleteResult } from '@/lib/glossary/types';

interface GlossarySearchProps {
  onSearchResults: (results: SearchResult[]) => void;
  onTermSelect?: (termId: string) => void;
  placeholder?: string;
  className?: string;
}

export function GlossarySearch({ 
  onSearchResults, 
  onTermSelect, 
  placeholder = "Search glossary terms...",
  className = ""
}: GlossarySearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<AutoCompleteResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        performSearch(query);
        getAutoComplete(query);
      } else {
        onSearchResults([]);
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  // Handle clicks outside to close suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) &&
          inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/glossary?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        onSearchResults(data.results || []);
      }
    } catch (error) {
      console.error('Search error:', error);
      onSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getAutoComplete = async (partial: string) => {
    if (partial.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await fetch(`/api/glossary/autocomplete?q=${encodeURIComponent(partial)}`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions || []);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Autocomplete error:', error);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion: AutoCompleteResult) => {
    setQuery(suggestion.term);
    setShowSuggestions(false);
    performSearch(suggestion.term);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {isLoading && (
          <div className="absolute right-3 top-2.5">
            <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none first:rounded-t-lg last:rounded-b-lg"
            >
              <div className="font-medium">{suggestion.term}</div>
              {suggestion.category && (
                <div className="text-sm text-gray-500">{suggestion.category}</div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}