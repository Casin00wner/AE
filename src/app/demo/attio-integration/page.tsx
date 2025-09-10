'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { AttioAgentWidget } from '@/components/attio/AttioAgentWidget'
import { 
  Building2, 
  DollarSign, 
  Calendar, 
  Users, 
  TrendingUp,
  Target,
  Brain
} from 'lucide-react'

// Mock data for demo
const mockOpportunity = {
  id: 'opp_123',
  name: 'Acme Corp - Workday Integration',
  stage: 'technical_evaluation',
  value: 75000,
  currency: 'USD',
  probability: 65,
  closeDate: '2024-03-15',
  competitors: ['Zapier', 'MuleSoft'],
  description: 'Unified API solution for Workday HRIS integration to enable AI agents'
}

const mockAccount = {
  id: 'acc_123',
  name: 'Acme Corp',
  domain: 'acme.com',
  industry: 'Technology',
  size: '500-1000 employees',
  website: 'https://acme.com'
}

const mockActivities = [
  {
    id: 'act_1',
    type: 'call' as const,
    subject: 'Technical Discovery Call',
    description: 'Discussed current Workday setup and integration challenges',
    createdAt: '2024-02-20T10:00:00Z'
  },
  {
    id: 'act_2',
    type: 'email' as const,
    subject: 'Follow-up with API Documentation',
    description: 'Sent comprehensive API docs and integration examples',
    createdAt: '2024-02-21T14:30:00Z'
  },
  {
    id: 'act_3',
    type: 'meeting' as const,
    subject: 'Demo Scheduled',
    description: 'Technical demo with their development team',
    createdAt: '2024-02-22T09:00:00Z'
  }
]

export default function AttioIntegrationDemo() {
  const [selectedOpportunity, setSelectedOpportunity] = useState(mockOpportunity.id)
  const [personality, setPersonality] = useState<'standard' | 'jonny_sales'>('standard')

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount)
  }

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'discovery': return 'bg-blue-100 text-blue-800'
      case 'technical_evaluation': return 'bg-yellow-100 text-yellow-800'
      case 'proposal': return 'bg-purple-100 text-purple-800'
      case 'negotiation': return 'bg-orange-100 text-orange-800'
      case 'closed_won': return 'bg-green-100 text-green-800'
      case 'closed_lost': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Attio CRM Integration Demo</h1>
          <p className="text-muted-foreground mt-2">
            AI-powered sales assistant embedded directly in your CRM workflow
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center space-x-2">
          <Brain className="h-4 w-4" />
          <span>AI Assistant Active</span>
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Opportunity Details (Left Column) */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Opportunity Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{mockOpportunity.name}</h3>
                <p className="text-sm text-muted-foreground">{mockOpportunity.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Value</Label>
                  <div className="flex items-center space-x-1">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-medium">
                      {formatCurrency(mockOpportunity.value, mockOpportunity.currency)}
                    </span>
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">Probability</Label>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-medium">{mockOpportunity.probability}%</span>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Stage</Label>
                <Badge className={getStageColor(mockOpportunity.stage)}>
                  {mockOpportunity.stage.replace('_', ' ')}
                </Badge>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Close Date</Label>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(mockOpportunity.closeDate).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Competitors</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {mockOpportunity.competitors.map((competitor) => (
                    <Badge key={competitor} variant="destructive">
                      {competitor}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Account Info</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-medium">{mockAccount.name}</h4>
                <p className="text-sm text-muted-foreground">{mockAccount.domain}</p>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Industry</Label>
                  <p className="text-sm">{mockAccount.industry}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Size</Label>
                  <p className="text-sm">{mockAccount.size}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Recent Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockActivities.map((activity) => (
                  <div key={activity.id} className="border-l-2 border-blue-200 pl-3">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {activity.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h5 className="text-sm font-medium">{activity.subject}</h5>
                    <p className="text-xs text-muted-foreground">{activity.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Assistant Widget (Right Column) */}
        <div className="lg:col-span-2">
          <AttioAgentWidget 
            opportunityId={selectedOpportunity}
            personality={personality}
            embedded={false}
          />
        </div>
      </div>

      {/* Demo Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Demo Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="opportunity">Opportunity ID</Label>
              <Input
                id="opportunity"
                value={selectedOpportunity}
                onChange={(e) => setSelectedOpportunity(e.target.value)}
                placeholder="Enter opportunity ID"
              />
            </div>
            
            <div>
              <Label>Agent Personality</Label>
              <div className="flex space-x-2 mt-2">
                <Button
                  variant={personality === 'standard' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPersonality('standard')}
                >
                  Standard Agent
                </Button>
                <Button
                  variant={personality === 'jonny_sales' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPersonality('jonny_sales')}
                >
                  Jonny Sales
                </Button>
              </div>
            </div>
            
            <div>
              <Label>Simulation Actions</Label>
              <div className="flex space-x-2 mt-2">
                <Button size="sm" variant="outline">
                  Add Competitor
                </Button>
                <Button size="sm" variant="outline">
                  Change Stage
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integration Info */}
      <Card>
        <CardHeader>
          <CardTitle>Integration Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Brain className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <h4 className="font-medium">Contextual Intelligence</h4>
              <p className="text-xs text-muted-foreground mt-1">
                AI analyzes deal context and provides relevant insights
              </p>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Target className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <h4 className="font-medium">Real-time Coaching</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Suggestions update automatically as deals progress
              </p>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Users className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <h4 className="font-medium">Embedded Experience</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Works directly within Attio deal pages
              </p>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <h4 className="font-medium">Competitive Intel</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Automatic competitive analysis and positioning
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}