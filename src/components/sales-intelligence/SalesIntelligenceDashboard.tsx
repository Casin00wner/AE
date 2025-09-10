'use client';

import { useState } from 'react';
import {
  TechStackProfile,
  CompetitiveInsights,
  BusinessTrigger,
  ContactProfile,
  Technology,
} from '@/lib/sales-intelligence/types';

interface SalesIntelligenceDashboardProps {
  companyDomain?: string;
  companyId?: string;
}

export function SalesIntelligenceDashboard({ 
  companyDomain = 'stackone.com',
  companyId = 'demo-company-123'
}: SalesIntelligenceDashboardProps) {
  const [activeTab, setActiveTab] = useState<'techstack' | 'competitive' | 'triggers' | 'contacts'>('techstack');
  const [loading, setLoading] = useState(false);
  const [techStack, setTechStack] = useState<TechStackProfile | null>(null);
  const [competitive, setCompetitive] = useState<CompetitiveInsights | null>(null);
  const [triggers, setTriggers] = useState<BusinessTrigger[]>([]);
  const [searchDomain, setSearchDomain] = useState(companyDomain);

  const fetchTechStack = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/sales-intelligence/company/${searchDomain}`);
      const result = await response.json();
      
      if (result.success) {
        setTechStack(result.data);
      } else {
        console.error('Failed to fetch tech stack:', result.error);
      }
    } catch (error) {
      console.error('Error fetching tech stack:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompetitiveAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/sales-intelligence/competitive-analysis/${companyId}`);
      const result = await response.json();
      
      if (result.success) {
        setCompetitive(result.data);
      } else {
        console.error('Failed to fetch competitive analysis:', result.error);
      }
    } catch (error) {
      console.error('Error fetching competitive analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTriggers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/sales-intelligence/triggers/${companyId}?relevanceThreshold=0.5`);
      const result = await response.json();
      
      if (result.success) {
        setTriggers(result.data);
      } else {
        console.error('Failed to fetch triggers:', result.error);
      }
    } catch (error) {
      console.error('Error fetching triggers:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderTechStackTab = () => (
    <div className="space-y-6">
      <div className="flex gap-4 items-center">
        <input
          type="text"
          value={searchDomain}
          onChange={(e) => setSearchDomain(e.target.value)}
          placeholder="Enter company domain (e.g., stackone.com)"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={fetchTechStack}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Analyze Tech Stack'}
        </button>
      </div>

      {techStack && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Company: {techStack.companyName}</h3>
            <p className="text-sm text-gray-600 mb-4">
              Last updated: {new Date(techStack.lastUpdated).toLocaleDateString()}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">High-Priority StackOne Opportunities</h4>
                <div className="space-y-2">
                  {techStack.technologies
                    .filter(tech => tech.integrationOpportunity?.priority === 'high')
                    .map((tech, index) => (
                      <TechnologyCard key={index} technology={tech} />
                    ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Technology Categories</h4>
                <div className="space-y-2">
                  {techStack.categories.map((category, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{category.name}</span>
                        {category.stackoneOpportunity && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                            StackOne Opportunity
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {category.technologies.length} technologies
                      </p>
                      {category.competitiveThreats.length > 0 && (
                        <p className="text-sm text-red-600 mt-1">
                          Threats: {category.competitiveThreats.join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderCompetitiveTab = () => (
    <div className="space-y-6">
      <button
        onClick={fetchCompetitiveAnalysis}
        disabled={loading}
        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
      >
        {loading ? 'Loading...' : 'Analyze Competition'}
      </button>

      {competitive && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Competitive Analysis</h3>
              <div className="flex gap-4">
                <span className={`px-3 py-1 rounded text-sm ${
                  competitive.threatLevel === 'high' ? 'bg-red-100 text-red-800' :
                  competitive.threatLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  Threat Level: {competitive.threatLevel}
                </span>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                  Win Probability: {Math.round(competitive.winProbability * 100)}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Current Vendors</h4>
                <div className="space-y-3">
                  {competitive.currentVendors.map((vendor, index) => (
                    <div key={index} className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{vendor.name}</span>
                        <span className="text-sm text-gray-600">{vendor.category}</span>
                      </div>
                      <div className="text-sm space-y-1">
                        <p><strong>Satisfaction:</strong> {vendor.satisfaction}</p>
                        {vendor.renewalDate && (
                          <p><strong>Renewal:</strong> {new Date(vendor.renewalDate).toLocaleDateString()}</p>
                        )}
                        <p><strong>Vulnerabilities:</strong> {vendor.vulnerabilities.slice(0, 2).join(', ')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Key Opportunities</h4>
                <div className="space-y-3">
                  {competitive.opportunities.map((opp, index) => (
                    <div key={index} className="p-3 bg-green-50 border border-green-200 rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium capitalize">{opp.type}</span>
                        <span className="text-sm text-gray-600">{opp.timeline}</span>
                      </div>
                      <p className="text-sm mb-2">{opp.description}</p>
                      <p className="text-sm text-green-700 font-medium">{opp.stackoneAdvantage}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
              <h4 className="font-medium mb-2">Recommended Strategy</h4>
              <p className="text-sm">{competitive.recommendedStrategy}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderTriggersTab = () => (
    <div className="space-y-6">
      <button
        onClick={fetchTriggers}
        disabled={loading}
        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
      >
        {loading ? 'Loading...' : 'Get Trigger Events'}
      </button>

      {triggers.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Business Trigger Events</h3>
          {triggers.map((trigger, index) => (
            <div key={index} className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium">{trigger.title}</h4>
                <div className="flex gap-2">
                  <span className={`px-2 py-1 text-xs rounded ${
                    trigger.priority === 'high' ? 'bg-red-100 text-red-800' :
                    trigger.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {trigger.priority}
                  </span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                    {Math.round(trigger.relevanceScore * 100)}% relevant
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">{trigger.description}</p>
              <div className="text-xs text-gray-500 mb-3">
                {trigger.source} • {new Date(trigger.date).toLocaleDateString()}
              </div>
              {trigger.suggestedActions.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium mb-1">Suggested Actions:</h5>
                  <ul className="text-sm text-gray-700 list-disc list-inside">
                    {trigger.suggestedActions.map((action, actionIndex) => (
                      <li key={actionIndex}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Intelligence Dashboard</h1>
        <p className="text-gray-600">
          Comprehensive prospect research powered by ZoomInfo, Cognism, and Apollo
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'techstack', label: 'Tech Stack Analysis', icon: '🔧' },
            { id: 'competitive', label: 'Competitive Intel', icon: '⚔️' },
            { id: 'triggers', label: 'Trigger Events', icon: '📡' },
            { id: 'contacts', label: 'Contact Mapping', icon: '👥' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'techstack' && renderTechStackTab()}
        {activeTab === 'competitive' && renderCompetitiveTab()}
        {activeTab === 'triggers' && renderTriggersTab()}
        {activeTab === 'contacts' && (
          <div className="text-center py-12">
            <p className="text-gray-500">Contact mapping functionality coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TechnologyCard({ technology }: { technology: Technology }) {
  return (
    <div className="p-3 border rounded-lg">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h5 className="font-medium">{technology.name}</h5>
          <p className="text-sm text-gray-600">{technology.category}</p>
        </div>
        <div className="text-right">
          <span className={`px-2 py-1 text-xs rounded ${
            technology.integrationOpportunity?.priority === 'high' ? 'bg-red-100 text-red-800' :
            technology.integrationOpportunity?.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {technology.integrationOpportunity?.priority}
          </span>
          <p className="text-xs text-gray-500 mt-1">
            {Math.round((technology.integrationOpportunity?.stackoneRelevance || 0) * 100)}% relevant
          </p>
        </div>
      </div>
      <p className="text-sm text-gray-700">{technology.integrationOpportunity?.reason}</p>
      <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
        <span>Confidence: {Math.round(technology.confidence * 100)}%</span>
        <span className={`px-2 py-1 rounded ${
          technology.usage === 'active' ? 'bg-green-100 text-green-800' :
          technology.usage === 'inactive' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {technology.usage}
        </span>
      </div>
    </div>
  );
}