/**
 * GoLinks Manager Component
 * 
 * Provides interface for managing GoLinks, viewing recommendations,
 * and accessing contextual resources.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  GoLink, 
  ResourceRecommendation, 
  SalesContext, 
  GoLinkAnalytics,
  CreateGoLinkRequest 
} from '@/lib/golinks/types';
import { goLinksService } from '@/lib/golinks/service';

interface GoLinksManagerProps {
  context?: SalesContext;
  personality?: 'standard' | 'jonny_sales';
  onLinkAccess?: (shortName: string) => void;
}

export function GoLinksManager({ 
  context, 
  personality = 'standard',
  onLinkAccess 
}: GoLinksManagerProps) {
  const [goLinks, setGoLinks] = useState<GoLink[]>([]);
  const [recommendations, setRecommendations] = useState<ResourceRecommendation[]>([]);
  const [analytics, setAnalytics] = useState<GoLinkAnalytics | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('search');

  useEffect(() => {
    loadData();
  }, [context]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load GoLinks based on context
      const links = await goLinksService.searchGoLinks({
        query: searchQuery,
        context,
        limit: 20
      });
      setGoLinks(links);

      // Load contextual recommendations if context is provided
      if (context) {
        const recs = await goLinksService.getContextualRecommendations(context);
        setRecommendations(recs);
      }

      // Load analytics
      const analyticsData = await goLinksService.getAnalytics();
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error loading GoLinks data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    const links = await goLinksService.searchGoLinks({
      query: searchQuery,
      context,
      limit: 20
    });
    setGoLinks(links);
  };

  const handleLinkClick = async (goLink: GoLink) => {
    if (context) {
      await goLinksService.trackUsage(goLink.shortName, context.aeId, context);
    }
    
    // Open link in new tab
    window.open(goLink.fullUrl, '_blank');
    
    // Notify parent component
    onLinkAccess?.(goLink.shortName);
  };

  const handleFeedback = async (shortName: string, effectiveness: 'helpful' | 'neutral' | 'not_helpful') => {
    if (context) {
      await goLinksService.recordFeedback(shortName, context.aeId, effectiveness);
    }
  };

  const getCategoryColor = (category: GoLink['category']) => {
    const colors = {
      competitive: 'bg-red-100 text-red-800',
      technical: 'bg-blue-100 text-blue-800',
      process: 'bg-green-100 text-green-800',
      template: 'bg-purple-100 text-purple-800',
      training: 'bg-yellow-100 text-yellow-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getPersonalityDelivery = (rec: ResourceRecommendation) => {
    return personality === 'jonny_sales' 
      ? rec.personalityDelivery.jonny 
      : rec.personalityDelivery.standard;
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">GoLinks & Resources</h2>
        {context && (
          <div className="text-sm text-gray-600">
            Context: {context.dealStage} • {context.currentActivity}
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="search">Search Links</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="create">Create Link</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search GoLinks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch}>Search</Button>
          </div>

          <div className="grid gap-4">
            {goLinks.map((goLink) => (
              <Card key={goLink.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                        go/{goLink.shortName}
                      </code>
                      <Badge className={getCategoryColor(goLink.category)}>
                        {goLink.category}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Used {goLink.usageCount} times
                      </span>
                    </div>
                    <h3 className="font-semibold mb-1">{goLink.description}</h3>
                    <p className="text-sm text-gray-600 mb-2">{goLink.fullUrl}</p>
                    <div className="flex flex-wrap gap-1">
                      {goLink.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button 
                      onClick={() => handleLinkClick(goLink)}
                      size="sm"
                    >
                      Open
                    </Button>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleFeedback(goLink.shortName, 'helpful')}
                        className="text-xs px-2"
                      >
                        👍
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleFeedback(goLink.shortName, 'not_helpful')}
                        className="text-xs px-2"
                      >
                        👎
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          {recommendations.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="text-gray-600">
                {context 
                  ? "No contextual recommendations available for this situation."
                  : "Provide a sales context to see personalized recommendations."
                }
              </p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {recommendations.map((rec, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-blue-100 text-blue-800">
                          {rec.type.replace('_', ' ')}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          Relevance: {rec.relevanceScore}/10
                        </span>
                      </div>
                      <h3 className="font-semibold mb-2">{rec.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        {getPersonalityDelivery(rec)}
                      </p>
                      {rec.goLink && (
                        <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                          go/{rec.goLink}
                        </code>
                      )}
                    </div>
                    {rec.goLink && (
                      <Button 
                        onClick={async () => {
                          const goLink = await goLinksService.getGoLink(rec.goLink!);
                          if (goLink) {
                            handleLinkClick(goLink);
                          }
                        }}
                        size="sm"
                      >
                        Access
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {analytics && (
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-4">
                <h3 className="font-semibold mb-3">Usage Overview</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Links:</span>
                    <span className="font-semibold">{analytics.totalLinks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Usage:</span>
                    <span className="font-semibold">{analytics.totalUsage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Users:</span>
                    <span className="font-semibold">{analytics.userAdoption.activeUsers}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold mb-3">Category Breakdown</h3>
                <div className="space-y-2">
                  {Object.entries(analytics.categoryBreakdown).map(([category, count]) => (
                    <div key={category} className="flex justify-between">
                      <span className="capitalize">{category}:</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4 md:col-span-2">
                <h3 className="font-semibold mb-3">Top Performing Links</h3>
                <div className="space-y-3">
                  {analytics.topPerformingLinks.slice(0, 5).map((item) => (
                    <div key={item.goLink.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div>
                        <code className="text-sm font-mono">go/{item.goLink.shortName}</code>
                        <p className="text-sm text-gray-600">{item.goLink.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold">
                          {(item.effectivenessScore * 100).toFixed(0)}% effective
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.usageCount} uses
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          <CreateGoLinkForm onSuccess={loadData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CreateGoLinkForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState<CreateGoLinkRequest>({
    shortName: '',
    fullUrl: '',
    description: '',
    category: 'technical',
    relevantContexts: [],
    tags: []
  });
  const [contextInput, setContextInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await goLinksService.createGoLink(formData, 'current-user');
      
      // Reset form
      setFormData({
        shortName: '',
        fullUrl: '',
        description: '',
        category: 'technical',
        relevantContexts: [],
        tags: []
      });
      setContextInput('');
      setTagInput('');
      
      onSuccess();
    } catch (error) {
      console.error('Error creating GoLink:', error);
      alert('Error creating GoLink. Please check the form and try again.');
    } finally {
      setLoading(false);
    }
  };

  const addContext = () => {
    if (contextInput.trim() && !formData.relevantContexts.includes(contextInput.trim())) {
      setFormData(prev => ({
        ...prev,
        relevantContexts: [...prev.relevantContexts, contextInput.trim()]
      }));
      setContextInput('');
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Create New GoLink</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Short Name</label>
          <Input
            placeholder="e.g., workday-guide"
            value={formData.shortName}
            onChange={(e) => setFormData(prev => ({ ...prev, shortName: e.target.value }))}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Full URL</label>
          <Input
            type="url"
            placeholder="https://..."
            value={formData.fullUrl}
            onChange={(e) => setFormData(prev => ({ ...prev, fullUrl: e.target.value }))}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <Input
            placeholder="Brief description of the resource"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            className="w-full p-2 border rounded"
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ 
              ...prev, 
              category: e.target.value as GoLink['category']
            }))}
          >
            <option value="competitive">Competitive</option>
            <option value="technical">Technical</option>
            <option value="process">Process</option>
            <option value="template">Template</option>
            <option value="training">Training</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Relevant Contexts</label>
          <div className="flex gap-2 mb-2">
            <Input
              placeholder="e.g., demo, workday, enterprise"
              value={contextInput}
              onChange={(e) => setContextInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addContext())}
            />
            <Button type="button" onClick={addContext}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-1">
            {formData.relevantContexts.map((context) => (
              <Badge key={context} variant="outline">
                {context}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({
                    ...prev,
                    relevantContexts: prev.relevantContexts.filter(c => c !== context)
                  }))}
                  className="ml-1 text-red-500"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Tags</label>
          <div className="flex gap-2 mb-2">
            <Input
              placeholder="e.g., integration, api, security"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            />
            <Button type="button" onClick={addTag}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-1">
            {formData.tags?.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({
                    ...prev,
                    tags: prev.tags?.filter(t => t !== tag) || []
                  }))}
                  className="ml-1 text-red-500"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Creating...' : 'Create GoLink'}
        </Button>
      </form>
    </Card>
  );
}