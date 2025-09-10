'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { DocumentSource, Document } from '../../lib/glossary/document-integration';

interface FilePickerProps {
  sourceId: string;
  sourceType: 'sharepoint' | 'confluence' | 'google_drive' | 'notion' | 'github' | 'gitlab';
  onFilesSelected: (files: Document[]) => void;
  onClose: () => void;
}

interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  lastModified?: Date;
  size?: number;
  children?: FileNode[];
  selected?: boolean;
}

export function DocumentFilePicker({ sourceId, sourceType, onFilesSelected, onClose }: FilePickerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadFileTree();
  }, [sourceId]);

  const loadFileTree = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/documents/sources/${sourceId}/files`);
      if (!response.ok) {
        throw new Error('Failed to load files');
      }

      const data = await response.json();
      setFileTree(data.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const toggleFileSelection = (fileId: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(fileId)) {
      newSelected.delete(fileId);
    } else {
      newSelected.add(fileId);
    }
    setSelectedFiles(newSelected);
  };

  const toggleFolderExpansion = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleSelectFiles = async () => {
    if (selectedFiles.size === 0) return;

    try {
      const response = await fetch(`/api/documents/sources/${sourceId}/files/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileIds: Array.from(selectedFiles)
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch file contents');
      }

      const data = await response.json();
      onFilesSelected(data.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch files');
    }
  };

  const renderFileNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.id);
    const isSelected = selectedFiles.has(node.id);

    return (
      <div key={node.id} className="select-none">
        <div
          className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-gray-50 ${
            isSelected ? 'bg-blue-50 border border-blue-200' : ''
          }`}
          style={{ paddingLeft: `${depth * 20 + 8}px` }}
          onClick={() => {
            if (node.type === 'file') {
              toggleFileSelection(node.id);
            } else {
              toggleFolderExpansion(node.id);
            }
          }}
        >
          {node.type === 'folder' ? (
            <span className="text-gray-500">
              {isExpanded ? '📂' : '📁'}
            </span>
          ) : (
            <span className="text-gray-500">📄</span>
          )}
          
          <span className="flex-1 text-sm">{node.name}</span>
          
          {node.type === 'file' && (
            <>
              {node.size && (
                <span className="text-xs text-gray-400">
                  {formatFileSize(node.size)}
                </span>
              )}
              {isSelected && (
                <Badge variant="secondary" className="text-xs">
                  Selected
                </Badge>
              )}
            </>
          )}
        </div>

        {node.type === 'folder' && isExpanded && node.children && (
          <div>
            {node.children.map(child => renderFileNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getSourceIcon = () => {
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
        return '📁';
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Loading files...</span>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <div className="text-red-600 mb-4">❌ {error}</div>
          <Button onClick={loadFileTree} variant="outline">
            Try Again
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getSourceIcon()}</span>
          <h3 className="text-lg font-semibold capitalize">
            Select {sourceType.replace('_', ' ')} Documents
          </h3>
        </div>
        <Button onClick={onClose} variant="ghost" size="sm">
          ✕
        </Button>
      </div>

      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          Select documents to import into your knowledge base. 
          The system will extract relevant terms and definitions automatically.
        </p>
      </div>

      <div className="border rounded-lg max-h-96 overflow-y-auto mb-4">
        {fileTree.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No documents found in this source.
          </div>
        ) : (
          <div className="p-2">
            {fileTree.map(node => renderFileNode(node))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {selectedFiles.size} file{selectedFiles.size !== 1 ? 's' : ''} selected
        </div>
        
        <div className="flex gap-2">
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
          <Button 
            onClick={handleSelectFiles}
            disabled={selectedFiles.size === 0}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Import Selected Files
          </Button>
        </div>
      </div>
    </Card>
  );
}