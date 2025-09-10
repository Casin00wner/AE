'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Document, DocumentSearchResult } from '../../lib/glossary/document-integration';

interface DocumentSearchProps {
  onDocumentSelect?: (document: Document) => void;
  placeholder?: string;
  contextQuery?: string; // For context-aware search
}

export function DocumentSearch({ 
  onDocumentSelect, 
  placeholder = "Search documents...",
  contextQuery 
}: DocumentSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DocumentSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);

  // Debounced search
  const debouncedSearch = useCallback(
    debounce(async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          query: searchQuery,
          limit: '10'
        });

        if (selectedSources.length > 0) {
          params.set('sources', selectedSources.join(','));
        }

        const response = await fetch(`/api/documents/search?${params}`);
        if (!response.ok) {
          throw new Error('Search failed');
        }

        const data = await response.json();
        setResults(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
      } finally {
        setLoading(false);
      }
    }, 300),
    [selectedSources]
  );

  useEffect(() => {
    debouncedSearch(query);
  }, [query, debouncedSearch]);

  // Auto-search with context query
  useEffect(() => {
    if (contextQuery && !query) {
      setQuery(contextQuery);
    }
  }, [contextQuery, query]);

  const highlightText = (text: string, searchQuery: string) => {
    if (!searchQuery) return text;
    
    const regex = new RegExp(`(${searchQuery})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 px-1 rounded">
          {part}
        </mark>
      ) : part
    );
  };

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'sharepoint':
        return '🔷';
      case 'confluence':
        return '🌐';
      case 'google_drive':
        return '💾';
      case 'notion':
        return '📝';
      case 'github':
        return '🐙';
      case 'gitlab':
        return '🦊';
      default:
        return '📄';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(date));
  };

  const truncateContent = (content: string, maxLength: number = 200) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="pr-10"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>

      {error && (
        <div className="text-red-600 text-sm">
          ❌ {error}
        </div>
      )}

      {results && (
        <div className="space-y-4">
          {/* Search stats */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              {results.totalCount} document{results.totalCount !== 1 ? 's' : ''} found
            </span>
            
            {/* Source filters */}
            {Object.keys(results.facets.sources).length > 1 && (
              <div className="flex items-center gap-2">
                <span>Filter by source:</span>
                {Object.entries(results.facets.sources).map(([sourceId, count]) => (
                  <Button
                    key={sourceId}
                    variant={selectedSources.includes(sourceId) ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setSelectedSources(prev => 
                        prev.includes(sourceId)
                          ? prev.filter(id => id !== sourceId)
                          : [...prev, sourceId]
                      );
                    }}
                  >
                    {sourceId} ({count})
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Search results */}
          <div className="space-y-3">
            {results.documents.length === 0 ? (
              <Card className="p-6 text-center">
                <div className="text-gray-500 mb-2">📄 No documents found</div>
                <p className="text-sm text-gray-600">
                  Try adjusting your search terms or check if document sources are synced.
                </p>
              </Card>
            ) : (
              results.documents.map(doc => (
                <Card 
                  key={doc.id} 
                  className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${
                    onDocumentSelect ? 'hover:bg-gray-50' : ''
                  }`}
                  onClick={() => onDocumentSelect?.(doc)}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl flex-shrink-0">
                      {getSourceIcon(doc.sourceType)}
                    </span>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-blue-600 truncate">
                          {highlightText(doc.title, query)}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          {doc.sourceType.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {highlightText(truncateContent(doc.content), query)}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>📅 {formatDate(doc.lastModified)}</span>
                        {doc.author && <span>👤 {doc.author}</span>}
                        <span>📁 {doc.path}</span>
                      </div>
                      
                      {doc.tags.length > 0 && (
                        <div className="flex items-center gap-1 mt-2">
                          {doc.tags.slice(0, 3).map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {doc.tags.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{doc.tags.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {doc.url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(doc.url, '_blank');
                        }}
                      >
                        🔗
                      </Button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>

          {/* Load more */}
          {results.documents.length < results.totalCount && (
            <div className="text-center">
              <Button 
                variant="outline"
                onClick={() => {
                  // Implement load more functionality
                  console.log('Load more documents');
                }}
              >
                Load More Documents
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}