/**
 * Main Agent Dashboard - Cohesive agent experience
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PersonalitySelector } from '@/components/personality/PersonalitySelector';
import { GlossarySearch } from '@/components/glossary/GlossarySearch';
import { HateradeDelivery } from '@/components/competitive-intelligence/HateradeDelivery';
import { ChopItUpDashboard } from '@/components/chop-it-up/ChopItUpDashboard';
import { AttioAgentWidget } from '@/components/attio/AttioAgentWidget';
import { ContextualGoLinksWidget } from '@/components/golinks/ContextualGoLinksWidget';
import { logger } from '@/lib/utils/logger';
import { agentIntegration, AgentContext, AgentResponse } from '@/lib/agent/integration';

interface ChatMessage {
  id: string;
  type: 'user' | 'agent';
  content: string;
  timestamp: Date;
  personality?: string;
  suggestions?: string[];
  resources?: Array<{
    title: string;
    url: string;
    type: string;
  }>;
}

interface AgentDashboardProps {
  userId: string;
  initialPersonality?: 'standard' | 'jonny_sales';
  currentDeal?: {
    id: string;
    stage: string;
    competitors: string[];
    accountId: string;
  };
  customerContext?: {
    domain: string;
    industry: string;
    techStack: string[];
  };
}

export function AgentDashboard({
  userId,
  initialPersonality = 'standard',
  currentDeal,
  customerContext
}: AgentDashboardProps) {
  const [personality, setPersonality] = useState<'standard' | 'jonny_sales'>(initialPersonality);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [suggestedActions, setSuggestedActions] = useState<string[]>([]);
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeAgent();
  }, [userId, personality]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeAgent = async () => {
    try {
      const context: AgentContext = {
        userId,
        personality,
        currentDeal,
        customerContext,
        sessionType: 'general'
      };

      const initData = await agentIntegration.initializeAgentSession(context);
      setWelcomeMessage(initData.welcomeMessage);
      setSuggestedActions(initData.suggestedActions);

      // Add welcome message to chat
      const welcomeMsg: ChatMessage = {
        id: `welcome-${Date.now()}`,
        type: 'agent',
        content: initData.welcomeMessage,
        timestamp: new Date(),
        personality,
        suggestions: initData.suggestedActions
      };

      setMessages([welcomeMsg]);

    } catch (error) {
      logger.error('Failed to initialize agent', {
        error: error instanceof Error ? error : new Error(String(error)),
        userId,
        component: 'agent-dashboard'
      });
    }
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsLoading(true);

    try {
      const context: AgentContext = {
        userId,
        personality,
        currentDeal,
        customerContext,
        sessionType: activeTab as any
      };

      const response = await agentIntegration.handleAgentQuery(currentMessage, context);

      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        type: 'agent',
        content: response.content,
        timestamp: new Date(),
        personality: response.personality,
        suggestions: response.suggestions,
        resources: response.resources
      };

      setMessages(prev => [...prev, agentMessage]);

    } catch (error) {
      logger.error('Failed to get agent response', {
        error: error instanceof Error ? error : new Error(String(error)),
        userId,
        query: currentMessage,
        component: 'agent-dashboard'
      });

      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        type: 'agent',
        content: personality === 'jonny_sales' 
          ? "Something went sideways there, but don't worry - even the best of us hit bumps. Try asking me something else!"
          : "I encountered an issue processing your request. Please try again or rephrase your question.",
        timestamp: new Date(),
        personality
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setCurrentMessage(suggestion);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header with personality selector */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AE Productivity Agent</h1>
          <p className="text-gray-600">Your AI-powered sales companion for StackOne</p>
        </div>
        <PersonalitySelector
          selectedPersonality={personality}
          onPersonalityChange={setPersonality}
        />
      </div>

      {/* Context indicators */}
      {(currentDeal || customerContext) && (
        <div className="flex flex-wrap gap-2">
          {currentDeal && (
            <Badge variant="outline">
              Deal: {currentDeal.stage} stage
            </Badge>
          )}
          {customerContext && (
            <>
              <Badge variant="outline">
                Industry: {customerContext.industry}
              </Badge>
              <Badge variant="outline">
                Domain: {customerContext.domain}
              </Badge>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main chat interface */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="chat">Chat</TabsTrigger>
              <TabsTrigger value="glossary">Glossary</TabsTrigger>
              <TabsTrigger value="competitive">Haterade</TabsTrigger>
              <TabsTrigger value="learning">Chop It Up</TabsTrigger>
              <TabsTrigger value="tools">Tools</TabsTrigger>
            </TabsList>

            <TabsContent value="chat" className="space-y-4">
              <Card className="h-96">
                <CardHeader>
                  <CardTitle className="text-lg">Agent Chat</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col h-full">
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.type === 'user'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          {message.suggestions && message.suggestions.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {message.suggestions.map((suggestion, index) => (
                                <button
                                  key={index}
                                  onClick={() => handleSuggestionClick(suggestion)}
                                  className="block w-full text-left text-xs bg-white bg-opacity-20 hover:bg-opacity-30 rounded px-2 py-1 transition-colors"
                                >
                                  {suggestion}
                                </button>
                              ))}
                            </div>
                          )}
                          {message.resources && message.resources.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {message.resources.map((resource, index) => (
                                <a
                                  key={index}
                                  href={resource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block text-xs underline hover:no-underline"
                                >
                                  📎 {resource.title}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                          <p className="text-sm">Thinking...</p>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input */}
                  <div className="flex space-x-2">
                    <Input
                      value={currentMessage}
                      onChange={(e) => setCurrentMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything about StackOne, competitors, or sales guidance..."
                      disabled={isLoading}
                    />
                    <Button onClick={handleSendMessage} disabled={isLoading || !currentMessage.trim()}>
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="glossary">
              <GlossarySearch />
            </TabsContent>

            <TabsContent value="competitive">
              <HateradeDelivery />
            </TabsContent>

            <TabsContent value="learning">
              <ChopItUpDashboard />
            </TabsContent>

            <TabsContent value="tools" className="space-y-4">
              {currentDeal && (
                <AttioAgentWidget dealId={currentDeal.id} />
              )}
              <ContextualGoLinksWidget 
                context={{
                  dealStage: currentDeal?.stage,
                  industry: customerContext?.industry,
                  competitors: currentDeal?.competitors
                }}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar with quick actions and context */}
        <div className="space-y-4">
          {/* Quick actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestedActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left"
                  onClick={() => handleSuggestionClick(action)}
                >
                  {action}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Current context */}
          {(currentDeal || customerContext) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Current Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {currentDeal && (
                  <div>
                    <p className="text-sm font-medium">Deal Stage</p>
                    <p className="text-sm text-gray-600">{currentDeal.stage}</p>
                  </div>
                )}
                {currentDeal?.competitors && currentDeal.competitors.length > 0 && (
                  <div>
                    <p className="text-sm font-medium">Competitors</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {currentDeal.competitors.map((competitor, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {competitor}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {customerContext && (
                  <div>
                    <p className="text-sm font-medium">Customer Industry</p>
                    <p className="text-sm text-gray-600">{customerContext.industry}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Agent status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Agent Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm">
                  {personality === 'jonny_sales' ? 'Jonny Sales' : 'Standard Agent'} Active
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}