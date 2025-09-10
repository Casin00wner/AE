/**
 * GoLinks Integration Demo
 * 
 * Demonstrates the GoLinks integration system with contextual
 * resource recommendations and smart navigation.
 */

'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GoLinksManager } from '@/components/golinks/GoLinksManager';
import { ContextualGoLinksWidget, AttioGoLinksWidget } from '@/components/golinks/ContextualGoLinksWidget';
import { SalesContext } from '@/lib/golinks/types';

export default function GoLinksIntegrationDemo() {
  const [selectedScenario, setSelectedScenario] = useState<string>('workday-demo');
  const [personality, setPersonality] = useState<'standard' | 'jonny_sales'>('standard');

  const scenarios: Record<string, SalesContext> = {
    'workday-demo': {
      dealStage: 'demo',
      industry: 'enterprise',
      competitors: ['workday'],
      painPoints: ['integration complexity', 'authentication challenges'],
      currentActivity: 'demo',
      aeId: 'demo-ae-001'
    },
    'zapier-competitive': {
      dealStage: 'proposal',
      competitors: ['zapier'],
      painPoints: ['enterprise security', 'scalability'],
      currentActivity: 'proposal',
      aeId: 'demo-ae-002'
    },
    'enterprise-negotiation': {
      dealStage: 'negotiation',
      industry: 'enterprise',
      painPoints: ['pricing', 'implementation timeline'],
      currentActivity: 'negotiation',
      aeId: 'demo-ae-003'
    },
    'prospecting': {
      dealStage: 'prospecting',
      industry: 'fintech',
      currentActivity: 'prospecting',
      aeId: 'demo-ae-004'
    }
  };

  const scenarioDescriptions = {
    'workday-demo': 'Enterprise prospect evaluating Workday integration alternatives',
    'zapier-competitive': 'Mid-market deal competing against Zapier for automation',
    'enterprise-negotiation': 'Large enterprise deal in final negotiation phase',
    'prospecting': 'Early stage prospecting in fintech vertical'
  };

  const currentContext = scenarios[selectedScenario];

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">GoLinks Integration Demo</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Smart navigation and contextual resource recommendations for sales teams.
          Experience how GoLinks provides the right resources at the right time.
        </p>
      </div>

      {/* Scenario Selection */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Demo Scenario</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium mb-2">Sales Scenario</label>
            <select
              className="w-full p-2 border rounded"
              value={selectedScenario}
              onChange={(e) => setSelectedScenario(e.target.value)}
            >
              {Object.entries(scenarioDescriptions).map(([key, description]) => (
                <option key={key} value={key}>
                  {description}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Agent Personality</label>
            <select
              className="w-full p-2 border rounded"
              value={personality}
              onChange={(e) => setPersonality(e.target.value as 'standard' | 'jonny_sales')}
            >
              <option value="standard">Standard Agent</option>
              <option value="jonny_sales">Jonny Sales</option>
            </select>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded">
          <h3 className="font-semibold mb-2">Current Context</h3>
          <div className="flex flex-wrap gap-2">
            <Badge>Stage: {currentContext.dealStage}</Badge>
            {currentContext.industry && <Badge>Industry: {currentContext.industry}</Badge>}
            {currentContext.competitors && (
              <Badge>Competitors: {currentContext.competitors.join(', ')}</Badge>
            )}
            {currentContext.currentActivity && (
              <Badge>Activity: {currentContext.currentActivity}</Badge>
            )}
          </div>
          {currentContext.painPoints && (
            <div className="mt-2">
              <span className="text-sm font-medium">Pain Points: </span>
              <span className="text-sm text-gray-600">
                {currentContext.painPoints.join(', ')}
              </span>
            </div>
          )}
        </div>
      </Card>

      <Tabs defaultValue="widget" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="widget">Contextual Widget</TabsTrigger>
          <TabsTrigger value="attio">Attio Integration</TabsTrigger>
          <TabsTrigger value="manager">Full Manager</TabsTrigger>
          <TabsTrigger value="features">Key Features</TabsTrigger>
        </TabsList>

        <TabsContent value="widget" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-xl font-semibold mb-4">Standard Widget</h3>
              <ContextualGoLinksWidget
                context={currentContext}
                personality={personality}
                maxItems={5}
                onLinkAccess={(shortName) => {
                  console.log(`Accessed: ${shortName}`);
                }}
              />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Compact Widget</h3>
              <ContextualGoLinksWidget
                context={currentContext}
                personality={personality}
                maxItems={3}
                compact={true}
                onLinkAccess={(shortName) => {
                  console.log(`Accessed: ${shortName}`);
                }}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="attio" className="space-y-6">
          <div className="max-w-md mx-auto">
            <h3 className="text-xl font-semibold mb-4 text-center">Attio CRM Integration</h3>
            <p className="text-gray-600 mb-6 text-center">
              This widget would appear embedded within Attio deal pages, providing
              contextual resources based on the specific opportunity.
            </p>
            <AttioGoLinksWidget
              opportunityId="opp_12345"
              context={currentContext}
              personality={personality}
            />
          </div>
        </TabsContent>

        <TabsContent value="manager" className="space-y-6">
          <GoLinksManager
            context={currentContext}
            personality={personality}
            onLinkAccess={(shortName) => {
              console.log(`Accessed: ${shortName}`);
            }}
          />
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="p-6">
              <h3 className="font-semibold mb-3">🎯 Contextual Intelligence</h3>
              <p className="text-sm text-gray-600">
                Automatically surfaces relevant resources based on deal stage, 
                competitors, industry, and current sales activity.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">🔗 Smart Navigation</h3>
              <p className="text-sm text-gray-600">
                Creates and manages go/ links for quick access to internal 
                documentation, battle cards, and sales resources.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">👥 Personality-Aware</h3>
              <p className="text-sm text-gray-600">
                Delivers recommendations in your preferred agent personality - 
                professional Standard Agent or street-smart Jonny Sales.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">📊 Usage Tracking</h3>
              <p className="text-sm text-gray-600">
                Tracks resource effectiveness and usage patterns to optimize 
                recommendations and measure ROI.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">🔄 CRM Integration</h3>
              <p className="text-sm text-gray-600">
                Embeds directly into Attio CRM deal pages for seamless 
                workflow integration without context switching.
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">⚡ Real-time Recommendations</h3>
              <p className="text-sm text-gray-600">
                Provides dynamic recommendations that adapt as deal context 
                changes and new competitive intelligence becomes available.
              </p>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">StackOne-Specific Examples</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-semibold mb-2">Workday Integration Deals</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• go/workday-battle-card - Competitive positioning</li>
                  <li>• go/workday-auth-guide - Technical authentication docs</li>
                  <li>• go/workday-case-study - Customer success stories</li>
                  <li>• go/workday-demo-script - Demo talking points</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Zapier Competitive Deals</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• go/zapier-comparison - Feature comparison matrix</li>
                  <li>• go/enterprise-security - Security advantage docs</li>
                  <li>• go/zapier-limitations - Known Zapier weaknesses</li>
                  <li>• go/enterprise-roi - ROI calculator for enterprise</li>
                </ul>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="p-6 bg-blue-50">
        <h3 className="text-xl font-semibold mb-3">Try It Out</h3>
        <p className="text-gray-700 mb-4">
          Change the scenario and personality settings above to see how the GoLinks system 
          adapts its recommendations. Notice how Jonny Sales delivers the same information 
          with more personality and street-smart advice.
        </p>
        <div className="flex gap-4">
          <Button 
            onClick={() => setSelectedScenario('workday-demo')}
            variant={selectedScenario === 'workday-demo' ? 'default' : 'outline'}
          >
            Workday Demo
          </Button>
          <Button 
            onClick={() => setSelectedScenario('zapier-competitive')}
            variant={selectedScenario === 'zapier-competitive' ? 'default' : 'outline'}
          >
            Zapier Competition
          </Button>
          <Button 
            onClick={() => setPersonality(personality === 'standard' ? 'jonny_sales' : 'standard')}
            variant="outline"
          >
            Switch to {personality === 'standard' ? 'Jonny Sales' : 'Standard Agent'}
          </Button>
        </div>
      </Card>
    </div>
  );
}