'use client';

import { useState, useEffect } from 'react';
import { GlossaryTerm, SearchResult, Category } from '@/lib/glossary/types';
import { GlossarySearch } from './GlossarySearch';
import { TermCard } from './TermCard';
import { TermForm } from './TermForm';

export function GlossaryManager() {
  const [terms, setTerms] = useState<GlossaryTerm[]>([]);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTerm, setEditingTerm] = useState<GlossaryTerm | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadTerms();
    loadCategories();
  }, [currentPage, selectedCategory]);

  const loadTerms = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20'
      });
      
      if (selectedCategory) {
        params.append('category', selectedCategory);
      }

      const response = await fetch(`/api/glossary?${params}`);
      if (response.ok) {
        const data = await response.json();
        if (currentPage === 1) {
          setTerms(data.terms || []);
        } else {
          setTerms(prev => [...prev, ...(data.terms || [])]);
        }
        setHasMore(data.pagination?.hasMore || false);
      }
    } catch (error) {
      console.error('Error loading terms:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/glossary/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleSearchResults = (results: SearchResult[]) => {
    setSearchResults(results);
    setIsSearching(results.length > 0);
  };

  const handleCreateTerm = async (data: any) => {
    try {
      const response = await fetch('/api/glossary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setShowForm(false);
        setCurrentPage(1);
        await loadTerms();
        await loadCategories();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create term');
      }
    } catch (error) {
      console.error('Error creating term:', error);
      alert('Failed to create term');
    }
  };

  const handleUpdateTerm = async (data: any) => {
    if (!editingTerm) return;

    try {
      const response = await fetch(`/api/glossary/${editingTerm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setEditingTerm(null);
        setCurrentPage(1);
        await loadTerms();
        await loadCategories();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update term');
      }
    } catch (error) {
      console.error('Error updating term:', error);
      alert('Failed to update term');
    }
  };

  const handleDeleteTerm = async (termId: string) => {
    try {
      const response = await fetch(`/api/glossary/${termId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setCurrentPage(1);
        await loadTerms();
        await loadCategories();
      } else {
        alert('Failed to delete term');
      }
    } catch (error) {
      console.error('Error deleting term:', error);
      alert('Failed to delete term');
    }
  };

  const handleEditTerm = (term: GlossaryTerm) => {
    setEditingTerm(term);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingTerm(null);
  };

  const handleLoadMore = () => {
    setCurrentPage(prev => prev + 1);
  };

  const displayTerms = isSearching ? searchResults.map(r => r.term) : terms;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Glossary Management</h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Add New Term
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <GlossarySearch
              onSearchResults={handleSearchResults}
              placeholder="Search terms, definitions, or tags..."
            />
          </div>
          <div className="md:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.termCount})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingTerm ? 'Edit Term' : 'Add New Term'}
            </h2>
            <TermForm
              term={editingTerm || undefined}
              onSubmit={editingTerm ? handleUpdateTerm : handleCreateTerm}
              onCancel={handleCancelForm}
            />
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {displayTerms.map((term, index) => {
          const searchResult = isSearching ? searchResults[index] : null;
          return (
            <TermCard
              key={term.id}
              term={term}
              onEdit={handleEditTerm}
              onDelete={handleDeleteTerm}
              showActions={true}
              highlightedTerm={searchResult?.highlightedTerm}
              highlightedDefinition={searchResult?.highlightedDefinition}
            />
          );
        })}
      </div>

      {displayTerms.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            {isSearching ? 'No terms found matching your search.' : 'No terms found. Add your first term to get started.'}
          </p>
        </div>
      )}

      {hasMore && !isSearching && (
        <div className="text-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={isLoading}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}

      {isLoading && displayTerms.length === 0 && (
        <div className="text-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading terms...</p>
        </div>
      )}
    </div>
  );
}