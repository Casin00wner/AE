'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Brain, 
  Target, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  CheckCircle,
  MessageSquare,
  Lightbulb
} from 'lucide-react'
import { 
  AttioContextualIntelligence, 
  AttioCoachingSuggestion,
  AttioOpportunity 
} from '@/lib/attio/types'
import { getOpportunityIntelligence } from '@/lib/attio/service'

interface AttioAgentWidgetProps {
  opportunityId: string
  personality?: 'standard' | 'jonny_sales'
  embedded?: boolean
}

export function AttioAgentWidget({ 
  opportunityId, 
  personality = 'standard',
  embedded = true 
}: AttioAgentWidgetProps) {
  const [intelligence, setIntelligence] = useState<AttioContextualIntelligence | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPersonality, setSelectedPersonality] = useState<'standard' | 'jonny_sales'>(personality)

  useEffect(() => {
    loadIntelligence()
  }, [opportunityId, selectedPersonality])

  const loadIntelligence = async () => {
    try {
      setLoading(true)
      setError(null)
      const intel = await getOpportunityIntelligence(opportunityId, selectedPersonality)
      setIntelligence(intel)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load intelligence')
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive'
      case 'medium': return 'default'
      case 'low': return 'secondary'
      default: return 'default'
    }
  }

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'competitive_intel': return <Target className="h-4 w-4" />
      case 'objection_handling': return <MessageSquare className="h-4 w-4" />
      case 'next_steps': return <CheckCircle className="h-4 w-4" />
      case 'deal_risk': return <AlertTriangle className="h-4 w-4" />
      default: return <Lightbulb className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <Card className={embedded ? 'border-0 shadow-none' : ''}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <Brain className="h-4 w-4 animate-pulse" />
            <span className="text-sm text-muted-foreground">Loading AI insights...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={embedded ? 'border-0 shadow-none' : ''}>
        <CardContent className="p-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadIntelligence}
            className="mt-2"
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!intelligence) return null

  return (
    <Card className={embedded ? 'border-0 shadow-none' : ''}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>AI Sales Assistant</span>
          </CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={selectedPersonality === 'standard' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPersonality('standard')}
            >
              Standard
            </Button>
            <Button
              variant={selectedPersonality === 'jonny_sales' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPersonality('jonny_sales')}
            >
              Jonny Sales
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <Tabs defaultValue="coaching" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="coaching">Coaching</TabsTrigger>
            <TabsTrigger value="competitive">Competitive</TabsTrigger>
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="next-steps">Next Steps</TabsTrigger>
          </TabsList>
          
          <TabsContent value="coaching" className="p-4 space-y-4">
            <div className="space-y-3">
              {intelligence.coachingSuggestions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No coaching suggestions available.</p>
              ) : (
                intelligence.coachingSuggestions.map((suggestion) => (
                  <Card key={suggestion.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getSuggestionIcon(suggestion.type)}
                          <h4 className="font-medium text-sm">{suggestion.title}</h4>
                        </div>
                        <Badge variant={getPriorityColor(suggestion.priority)}>
                          {suggestion.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {suggestion.description}
                      </p>
                      {suggestion.actionItems.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Action Items:</p>
                          <ul className="text-xs space-y-1">
                            {suggestion.actionItems.map((item, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <CheckCircle className="h-3 w-3 mt-0.5 text-green-500" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="competitive" className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span>Our Advantages</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="text-xs space-y-1">
                    {intelligence.competitiveIntel.advantages.map((advantage, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle className="h-3 w-3 mt-0.5 text-green-500" />
                        <span>{advantage}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span>Competitive Threats</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="text-xs space-y-1">
                    {intelligence.competitiveIntel.threats.map((threat, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <AlertTriangle className="h-3 w-3 mt-0.5 text-red-500" />
                        <span>{threat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            {intelligence.competitiveIntel.objections.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>Common Objections</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="text-xs space-y-2">
                    {intelligence.competitiveIntel.objections.map((objection, index) => (
                      <li key={index} className="p-2 bg-muted rounded text-muted-foreground">
                        {objection}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="intelligence" className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>Key Personnel</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    {intelligence.accountIntel.keyPersonnel.map((contact) => (
                      <div key={contact.id} className="text-xs">
                        <div className="font-medium">{contact.firstName} {contact.lastName}</div>
                        <div className="text-muted-foreground">{contact.title}</div>
                        <div className="text-muted-foreground">{contact.email}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Tech Stack</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-1">
                    {intelligence.accountIntel.techStack.map((tech, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {intelligence.accountIntel.recentNews.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Recent News</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="text-xs space-y-1">
                    {intelligence.accountIntel.recentNews.map((news, index) => (
                      <li key={index} className="text-muted-foreground">{news}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="next-steps" className="p-4">
            <div className="space-y-3">
              {intelligence.nextSteps.map((step, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                    {index + 1}
                  </div>
                  <p className="text-sm">{step}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}