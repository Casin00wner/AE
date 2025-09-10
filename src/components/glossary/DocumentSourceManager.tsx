'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { DocumentSource, SyncResult } from '../../lib/glossary/document-integration';
import { DocumentFilePicker } from './DocumentFilePicker';

interface DocumentSourceManagerProps {
  onSourcesChange?: () => void;
}

export function DocumentSourceManager({ onSourcesChange }: DocumentSourceManagerProps) {
  const [sources, setSources] = useState<DocumentSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showFilePicker, setShowFilePicker] = useState<DocumentSource | null>(null);
  const [syncingSource, setSyncingSource] = useState<string | null>(null);

  useEffect(() => {
    loadSources();
  }, []);

  const loadSources = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/documents/sources');
      if (!response.ok) {
        throw new Error('Failed to load document sources');
      }

      const data = await response.json();
      setSources(data.sources);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sources');
    } finally {
      setLoading(false);
    }
  };

  const syncSource = async (sourceId: string) => {
    try {
      setSyncingSource(sourceId);
      
      const response = await fetch(`/api/documents/sources/${sourceId}/sync`, {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error('Failed to sync source');
      }

      const result: SyncResult = await response.json();
      
      // Show sync results
      alert(`Sync completed!\nDocuments processed: ${result.documentsProcessed}\nTerms extracted: ${result.termsExtracted}\nDuration: ${Math.round(result.duration / 1000)}s`);
      
      // Reload sources to update sync status
      await loadSources();
      onSourcesChange?.();
    } catch (err) {
      alert(`Sync failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSyncingSource(null);
    }
  };

  const toggleSource = async (sourceId: string, enabled: boolean) => {
    try {
      const response = await fetch(`/api/documents/sources/${sourceId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled })
      });

      if (!response.ok) {
        throw new Error('Failed to update source');
      }

      await loadSources();
      onSourcesChange?.();
    } catch (err) {
      alert(`Failed to update source: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const removeSource = async (sourceId: string) => {
    if (!confirm('Are you sure you want to remove this document source? All imported documents will be deleted.')) {
      return;
    }

    try {
      const response = await fetch(`/api/documents/sources/${sourceId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to remove source');
      }

      await loadSources();
      onSourcesChange?.();
    } catch (err) {
      alert(`Failed to remove source: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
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
        return '📁';
    }
  };

  const getStatusBadge = (source: DocumentSource) => {
    switch (source.syncStatus) {
      case 'syncing':
        return <Badge variant="secondary">🔄 Syncing</Badge>;
      case 'error':
        return <Badge variant="destructive">❌ Error</Badge>;
      default:
        return <Badge variant="outline">✅ Ready</Badge>;
    }
  };

  const formatLastSync = (date?: Date) => {
    if (!date) return 'Never';
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
      Math.round((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
      'day'
    );
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Loading document sources...</span>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <div className="text-red-600 mb-4">❌ {error}</div>
          <Button onClick={loadSources} variant="outline">
            Try Again
          </Button>
        </div>
      </Card>
    );
  }

  if (showFilePicker) {
    return (
      <DocumentFilePicker
        sourceId={showFilePicker.id}
        sourceType={showFilePicker.type as any}
        onFilesSelected={(files) => {
          console.log('Files selected:', files);
          setShowFilePicker(null);
          // Optionally trigger a sync after file selection
        }}
        onClose={() => setShowFilePicker(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Document Sources</h2>
        <Button onClick={() => setShowAddForm(true)}>
          Add Source
        </Button>
      </div>

      {showAddForm && (
        <AddSourceForm
          onSuccess={() => {
            setShowAddForm(false);
            loadSources();
            onSourcesChange?.();
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      <div className="grid gap-4">
        {sources.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-gray-500 mb-4">
              📁 No document sources configured
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Connect to SharePoint, Confluence, Google Drive, or other document sources 
              to automatically import and sync your knowledge base.
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              Add Your First Source
            </Button>
          </Card>
        ) : (
          sources.map(source => (
            <Card key={source.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getSourceIcon(source.type)}</span>
                  <div>
                    <h3 className="font-semibold">{source.name}</h3>
                    <p className="text-sm text-gray-600 capitalize">
                      {source.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(source)}
                  
                  <Button
                    onClick={() => toggleSource(source.id, !source.enabled)}
                    variant="outline"
                    size="sm"
                  >
                    {source.enabled ? 'Disable' : 'Enable'}
                  </Button>

                  <Button
                    onClick={() => setShowFilePicker(source)}
                    variant="outline"
                    size="sm"
                    disabled={!source.enabled}
                  >
                    Browse Files
                  </Button>

                  <Button
                    onClick={() => syncSource(source.id)}
                    variant="outline"
                    size="sm"
                    disabled={!source.enabled || syncingSource === source.id}
                  >
                    {syncingSource === source.id ? '🔄' : '🔄'} Sync
                  </Button>

                  <Button
                    onClick={() => removeSource(source.id)}
                    variant="destructive"
                    size="sm"
                  >
                    Remove
                  </Button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                <span>Last sync: {formatLastSync(source.lastSync)}</span>
                {source.errorMessage && (
                  <span className="text-red-600">Error: {source.errorMessage}</span>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

interface AddSourceFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

function AddSourceForm({ onSuccess, onCancel }: AddSourceFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'sharepoint' as DocumentSource['type'],
    connectionId: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/documents/sources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          enabled: true
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add source');
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add source');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Add Document Source</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Source Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Company SharePoint"
            required
          />
        </div>

        <div>
          <Label htmlFor="type">Source Type</Label>
          <select
            id="type"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as DocumentSource['type'] })}
            className="w-full p-2 border rounded-md"
            required
          >
            <option value="sharepoint">SharePoint</option>
            <option value="confluence">Confluence</option>
            <option value="google_drive">Google Drive</option>
            <option value="notion">Notion</option>
            <option value="github">GitHub</option>
            <option value="gitlab">GitLab</option>
          </select>
        </div>

        <div>
          <Label htmlFor="connectionId">Connection ID</Label>
          <Input
            id="connectionId"
            value={formData.connectionId}
            onChange={(e) => setFormData({ ...formData, connectionId: e.target.value })}
            placeholder="StackOne connection ID"
            required
          />
          <p className="text-xs text-gray-600 mt-1">
            Get this from your StackOne dashboard after setting up the integration
          </p>
        </div>

        {error && (
          <div className="text-red-600 text-sm">
            ❌ {error}
          </div>
        )}

        <div className="flex gap-2">
          <Button type="button" onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add Source'}
          </Button>
        </div>
      </form>
    </Card>
  );
}