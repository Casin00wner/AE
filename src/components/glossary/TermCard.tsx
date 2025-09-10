'use client';

import { GlossaryTerm } from '@/lib/glossary/types';

interface TermCardProps {
  term: GlossaryTerm;
  onEdit?: (term: GlossaryTerm) => void;
  onDelete?: (termId: string) => void;
  showActions?: boolean;
  highlightedTerm?: string;
  highlightedDefinition?: string;
}

export function TermCard({ 
  term, 
  onEdit, 
  onDelete, 
  showActions = false,
  highlightedTerm,
  highlightedDefinition
}: TermCardProps) {
  const handleEdit = () => {
    onEdit?.(term);
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete the term "${term.term}"?`)) {
      onDelete?.(term.id);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900">
          {highlightedTerm ? (
            <span dangerouslySetInnerHTML={{ __html: highlightedTerm }} />
          ) : (
            term.term
          )}
        </h3>
        {showActions && (
          <div className="flex space-x-2">
            <button
              onClick={handleEdit}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="text-gray-700 mb-4">
        {highlightedDefinition ? (
          <span dangerouslySetInnerHTML={{ __html: highlightedDefinition }} />
        ) : (
          term.definition
        )}
      </div>

      {term.category && (
        <div className="mb-3">
          <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            {term.category}
          </span>
        </div>
      )}

      {term.tags.length > 0 && (
        <div className="mb-3">
          <div className="flex flex-wrap gap-1">
            {term.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {term.salesContext && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Sales Context:</h4>
          <p className="text-sm text-gray-600">{term.salesContext}</p>
        </div>
      )}

      {term.usageExamples.length > 0 && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Usage Examples:</h4>
          <ul className="text-sm text-gray-600 list-disc list-inside">
            {term.usageExamples.map((example, index) => (
              <li key={index}>{example}</li>
            ))}
          </ul>
        </div>
      )}

      {term.relatedTerms.length > 0 && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Related Terms:</h4>
          <div className="flex flex-wrap gap-1">
            {term.relatedTerms.map((relatedTerm, index) => (
              <span
                key={index}
                className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded"
              >
                {relatedTerm}
              </span>
            ))}
          </div>
        </div>
      )}

      {term.competitiveInfo && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Competitive Info:</h4>
          <p className="text-sm text-gray-600">{term.competitiveInfo}</p>
        </div>
      )}

      <div className="text-xs text-gray-400 mt-4">
        Created: {new Date(term.createdAt).toLocaleDateString()}
        {term.updatedAt !== term.createdAt && (
          <span> • Updated: {new Date(term.updatedAt).toLocaleDateString()}</span>
        )}
      </div>
    </div>
  );
}