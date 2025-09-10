/**
 * Contextual GoLinks Widget
 * 
 * A compact widget that shows relevant GoLinks and resources
 * based on the current sales context. Can be embedded in CRM
 * interfaces or other sales tools.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  GoLink, 
  ResourceRecommendation, 
  SalesContext 
} from '@/lib/golinks/types';
import { goLinksService } from '@/lib/golinks/service';

interface ContextualGoLinksWidgetProps {
  context: SalesContext;
  personality?: 'standard' | 'jonny_sales';
  maxItems?: number;
  compact?: boolean;
  onLinkAccess?: (shortName: string) => void;
}

export function ContextualGoLinksWidget({ 
  context, 
  personality = 'standard',
  maxItems = 5,
  compact = false,
  onLinkAccess 
}: ContextualGoLinksWidgetProps) {
  const [recommendations, setRecommendations] = useState<ResourceRecommendation[]>([]);
  const [quickLinks, setQuickLinks] = useState<GoLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    loadContextualData();
  }, [context]);

  const loadContextualData = async () => {
    setLoading(true);
    try {
      // Get contextual recommendations
      const recs = await goLinksService.getContextualRecommendations(context);
      setRecommendations(recs.slice(0, maxItems));

      // Get quick access links based on context
      const links = await goLinksService.searchGoLinks({
        context,
        limit: maxItems
      });
      setQuickLinks(links);
    } catch (error) {
      console.error('Error loading contextual GoLinks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = async (goLink: GoLink) => {
    await goLinksService.trackUsage(goLink.shortName, context.aeId, context);
    window.open(goLink.fullUrl, '_blank');
    onLinkAccess?.(goLink.shortName);
  };

  const handleRecommendationClick = async (rec: ResourceRecommendation) => {
    if (rec.goLink) {
      const goLink = await goLinksService.getGoLink(rec.goLink);
      if (goLink) {
        handleLinkClick(goLink);
      }
    }
  };

  const getPersonalityDelivery = (rec: ResourceRecommendation) => {
    return personality === 'jonny_sales' 
      ? rec.personalityDelivery.jonny 
      : rec.personalityDelivery.standard;
  };

  if (loading) {
    return (
      <Card className={`p-4 ${compact ? 'max-w-sm' : ''}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </Card>
    );
  }

  if (compact) {
    return (
      <Card className="p-3 max-w-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Quick Links</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="text-xs"
          >
            {expanded ? 'Less' : 'More'}
          </Button>
        </div>

        <div className="space-y-2">
          {(expanded ? quickLinks : quickLinks.slice(0, 3)).map((link) => (
            <div key={link.id} className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <code className="text-xs font-mono text-blue-600">
                  go/{link.shortName}
                </code>
                <p className="text-xs text-gray-600 truncate">
                  {link.description}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleLinkClick(link)}
                className="text-xs px-2 py-1 h-auto"
              >
                Open
              </Button>
            </div>
          ))}
        </div>

        {recommendations.length > 0 && expanded && (
          <div className="mt-4 pt-3 border-t">
            <h4 className="font-semibold text-xs mb-2">Recommendations</h4>
            <div className="space-y-2">
              {recommendations.slice(0, 2).map((rec, index) => (
                <div key={index} className="text-xs">
                  <p className="font-medium">{rec.title}</p>
                  <p className="text-gray-600 text-xs">
                    {getPersonalityDelivery(rec).substring(0, 80)}...
                  </p>
                  {rec.goLink && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRecommendationClick(rec)}
                      className="text-xs mt-1 h-auto py-1"
                    >
                      Access
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Contextual Resources</h3>
        <div className="text-xs text-gray-500">
          {context.dealStage && (
            <Badge variant="outline" className="text-xs">
              {context.dealStage}
            </Badge>
          )}
        </div>
      </div>

      {recommendations.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium text-sm mb-3">
            {personality === 'jonny_sales' ? "Jonny's Picks" : "Recommended for You"}
          </h4>
          <div className="space-y-3">
            {recommendations.map((rec, index) => (
              <div key={index} className="border-l-2 border-blue-200 pl-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="text-xs bg-blue-100 text-blue-800">
                        {rec.type.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {rec.relevanceScore}/10
                      </span>
                    </div>
                    <h5 className="font-medium text-sm mb-1">{rec.title}</h5>
                    <p className="text-xs text-gray-600 mb-2">
                      {getPersonalityDelivery(rec)}
                    </p>
                    {rec.goLink && (
                      <code className="text-xs font-mono bg-gray-100 px-1 py-0.5 rounded">
                        go/{rec.goLink}
                      </code>
                    )}
                  </div>
                  {rec.goLink && (
                    <Button
                      size="sm"
                      onClick={() => handleRecommendationClick(rec)}
                      className="text-xs"
                    >
                      Access
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {quickLinks.length > 0 && (
        <div>
          <h4 className="font-medium text-sm mb-3">Quick Access</h4>
          <div className="grid gap-2">
            {quickLinks.map((link) => (
              <div key={link.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="text-xs font-mono text-blue-600">
                      go/{link.shortName}
                    </code>
                    <Badge className="text-xs" variant="outline">
                      {link.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600">{link.description}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleLinkClick(link)}
                  className="text-xs"
                >
                  Open
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {recommendations.length === 0 && quickLinks.length === 0 && (
        <div className="text-center py-6 text-gray-500">
          <p className="text-sm">No contextual resources found.</p>
          <p className="text-xs mt-1">
            Resources will appear based on your current deal stage and context.
          </p>
        </div>
      )}
    </Card>
  );
}

// Specialized widget for Attio CRM integration
export function AttioGoLinksWidget({ 
  opportunityId, 
  context, 
  personality = 'standard' 
}: {
  opportunityId: string;
  context: SalesContext;
  personality?: 'standard' | 'jonny_sales';
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Deal Resources</h3>
        <Badge variant="outline" className="text-xs">
          Opportunity: {opportunityId}
        </Badge>
      </div>
      
      <ContextualGoLinksWidget
        context={context}
        personality={personality}
        maxItems={3}
        compact={true}
        onLinkAccess={(shortName) => {
          console.log(`Accessed ${shortName} from Attio opportunity ${opportunityId}`);
        }}
      />
    </div>
  );
}