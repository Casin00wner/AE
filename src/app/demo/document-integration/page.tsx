'use client';

import React, { useState } from 'react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { DocumentSourceManager } from '../../../components/glossary/DocumentSourceManager';
import { DocumentSearch } from '../../../components/glossary/DocumentSearch';

export default function DocumentIntegrationDemo() {
  const [activeTab, setActiveTab] = useState('sources');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSourcesChange = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">
            📄 Document Integration Demo
          </h1>
          <p className="text-gray-600 mb-6">
            Demonstrate StackOne Documents API integration for unified access to enterprise document sources.
            This system provides context-aware document search, real-time sync, and automatic term extraction.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-800 mb-2">🚀 Key Features Implemented:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>✅ StackOne Documents API integration for internal knowledge base access</li>
              <li>✅ Context-aware document search and retrieval</li>
              <li>✅ File picker integration for SharePoint, Confluence, and Google Drive</li>
              <li>✅ Real-time document sync and change notifications via webhooks</li>
              <li>✅ Automatic term extraction from document content</li>
              <li>✅ Document source management with sync status tracking</li>
            </ul>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="sources">Document Sources</TabsTrigger>
            <TabsTrigger value="search">Document Search</TabsTrigger>
            <TabsTrigger value="integration">Integration Flow</TabsTrigger>
            <TabsTrigger value="api">API Endpoints</TabsTrigger>
          </TabsList>

          <TabsContent value="sources" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Document Source Management</h2>
              <p className="text-gray-600 mb-6">
                Configure and manage connections to various document sources through StackOne's unified API.
                Each source can be individually enabled/disabled and synced on-demand or automatically.
              </p>
              <DocumentSourceManager onSourcesChange={handleSourcesChange} />
            </Card>
          </TabsContent>

          <TabsContent value="search" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Context-Aware Document Search</h2>
              <p className="text-gray-600 mb-6">
                Search across all connected document sources with intelligent filtering and relevance ranking.
                Results include document metadata, extracted terms, and direct links to source systems.
              </p>
              <DocumentSearch 
                key={refreshKey}
                placeholder="Search across all document sources..."
                onDocumentSelect={(doc) => {
                  console.log('Selected document:', doc);
                  alert(`Selected: ${doc.title}\nFrom: ${doc.sourceType}\nPath: ${doc.path}`);
                }}
              />
            </Card>
          </TabsContent>

          <TabsContent value="integration" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Integration Architecture</h2>
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">🔄 Document Sync Flow</h3>
                  <ol className="text-sm space-y-2">
                    <li><strong>1. Connection Setup:</strong> Configure StackOne connection for each document source</li>
                    <li><strong>2. Initial Sync:</strong> Fetch all documents and metadata from source systems</li>
                    <li><strong>3. Term Extraction:</strong> Use StackOne AI to extract relevant terms and definitions</li>
                    <li><strong>4. Real-time Updates:</strong> Webhook notifications for document changes</li>
                    <li><strong>5. Search Indexing:</strong> Maintain searchable index with full-text capabilities</li>
                  </ol>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">📊 Supported Document Sources</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <h4 className="font-medium">Enterprise Platforms:</h4>
                      <ul className="space-y-1">
                        <li>🔷 SharePoint Online</li>
                        <li>🌐 Confluence</li>
                        <li>📝 Notion</li>
                        <li>💾 Google Drive</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium">Developer Platforms:</h4>
                      <ul className="space-y-1">
                        <li>🐙 GitHub Repositories</li>
                        <li>🦊 GitLab Wikis</li>
                        <li>📚 API Documentation</li>
                        <li>📖 README Files</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">🤖 AI-Powered Features</h3>
                  <ul className="text-sm space-y-1">
                    <li>• Automatic term extraction with confidence scoring</li>
                    <li>• Context-aware search with semantic understanding</li>
                    <li>• Duplicate detection and term consolidation</li>
                    <li>• Sales-context optimization for AE productivity</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="api" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">API Endpoints</h2>
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Document Source Management</h3>
                  <div className="space-y-2 text-sm font-mono">
                    <div><span className="text-green-600">GET</span> /api/documents/sources - List all document sources</div>
                    <div><span className="text-blue-600">POST</span> /api/documents/sources - Add new document source</div>
                    <div><span className="text-yellow-600">PATCH</span> /api/documents/sources/[id] - Update source settings</div>
                    <div><span className="text-red-600">DELETE</span> /api/documents/sources/[id] - Remove source</div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Document Operations</h3>
                  <div className="space-y-2 text-sm font-mono">
                    <div><span className="text-blue-600">POST</span> /api/documents/sources/[id]/sync - Sync documents from source</div>
                    <div><span className="text-green-600">GET</span> /api/documents/sources/[id]/files - Browse source files</div>
                    <div><span className="text-blue-600">POST</span> /api/documents/sources/[id]/files/content - Get file contents</div>
                    <div><span className="text-green-600">GET</span> /api/documents/search - Search across all documents</div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Real-time Integration</h3>
                  <div className="space-y-2 text-sm font-mono">
                    <div><span className="text-blue-600">POST</span> /api/documents/webhook - Handle StackOne webhooks</div>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Webhook endpoint for real-time document change notifications from StackOne
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">🔧 Implementation Details</h3>
                  <ul className="text-sm space-y-1">
                    <li>• All endpoints require authentication via NextAuth</li>
                    <li>• Document content is stored in PostgreSQL with full-text search</li>
                    <li>• Extracted terms are linked to source documents for traceability</li>
                    <li>• Webhook signatures are validated for security</li>
                    <li>• Error handling includes retry logic and graceful degradation</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4">🎯 Requirements Validation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">✅ Requirement 5.1 - Knowledge Source Integration</h3>
              <p className="text-sm text-gray-600">
                Implemented StackOne Documents API integration with support for multiple enterprise document sources
                including SharePoint, Confluence, Google Drive, and developer platforms.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">✅ Requirement 5.2 - Real-time Sync</h3>
              <p className="text-sm text-gray-600">
                Webhook integration provides real-time document change notifications with automatic content updates
                and term re-extraction when documents are modified.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">✅ Requirement 5.3 - Content Processing</h3>
              <p className="text-sm text-gray-600">
                Automated content extraction and term identification using StackOne's AI capabilities with
                confidence scoring and sales-context optimization.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">✅ Requirement 5.4 - File Picker Integration</h3>
              <p className="text-sm text-gray-600">
                Interactive file picker component allows users to browse and select specific documents from
                connected sources with preview and batch selection capabilities.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}