/**
 * StackOne-specific AE onboarding flow
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PersonalitySelector } from '@/components/personality/PersonalitySelector';
import { DocumentFilePicker } from '@/components/glossary/DocumentFilePicker';
import { logger } from '@/lib/utils/logger';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

interface CustomerIntelligence {
  domain: string;
  industry: string;
  techStack: string[];
  documents: File[];
  competitors: string[];
  painPoints: string[];
}

interface OnboardingProgress {
  currentStep: number;
  steps: OnboardingStep[];
  customerIntelligence: CustomerIntelligence;
  selectedPersonality: 'standard' | 'jonny_sales';
  testResults: {
    glossaryTest: boolean;
    competitiveTest: boolean;
    coachingTest: boolean;
  };
}

export function StackOneOnboarding() {
  const [progress, setProgress] = useState<OnboardingProgress>({
    currentStep: 0,
    steps: [
      {
        id: 'welcome',
        title: 'Welcome to Your AE Productivity Agent',
        description: 'Get introduced to your new AI-powered sales companion',
        completed: false
      },
      {
        id: 'personality',
        title: 'Choose Your Agent Personality',
        description: 'Select the coaching style that works best for you',
        completed: false
      },
      {
        id: 'customer_intel',
        title: 'Upload Customer Intelligence',
        description: 'Teach your agent about your specific customers and territory',
        completed: false
      },
      {
        id: 'stackone_context',
        title: 'StackOne Market Context',
        description: 'Learn about StackOne\'s positioning in the unified API market',
        completed: false
      },
      {
        id: 'validation',
        title: 'Test Your Agent',
        description: 'Validate that your agent understands your customer context',
        completed: false
      },
      {
        id: 'integration',
        title: 'Connect Your Tools',
        description: 'Integrate with Attio CRM and GoLinks for seamless workflow',
        completed: false
      }
    ],
    customerIntelligence: {
      domain: '',
      industry: '',
      techStack: [],
      documents: [],
      competitors: [],
      painPoints: []
    },
    selectedPersonality: 'standard',
    testResults: {
      glossaryTest: false,
      competitiveTest: false,
      coachingTest: false
    }
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [validationMessages, setValidationMessages] = useState<string[]>([]);

  const currentStep = progress.steps[progress.currentStep];

  const handleNextStep = async () => {
    if (progress.currentStep < progress.steps.length - 1) {
      // Mark current step as completed
      const updatedSteps = [...progress.steps];
      updatedSteps[progress.currentStep].completed = true;

      setProgress(prev => ({
        ...prev,
        currentStep: prev.currentStep + 1,
        steps: updatedSteps
      }));

      // Log progress
      logger.info('Onboarding step completed', {
        userId: 'current-user', // Replace with actual user ID
        step: currentStep.id,
        component: 'onboarding'
      });
    }
  };

  const handlePersonalitySelect = (personality: 'standard' | 'jonny_sales') => {
    setProgress(prev => ({
      ...prev,
      selectedPersonality: personality
    }));
  };

  const handleCustomerIntelligenceUpdate = (updates: Partial<CustomerIntelligence>) => {
    setProgress(prev => ({
      ...prev,
      customerIntelligence: {
        ...prev.customerIntelligence,
        ...updates
      }
    }));
  };

  const handleDocumentUpload = async (files: File[]) => {
    setIsProcessing(true);
    try {
      // Process documents using StackOne Documents API
      const formData = new FormData();
      files.forEach(file => formData.append('documents', file));
      formData.append('context', 'customer_intelligence');

      const response = await fetch('/api/documents/process', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        handleCustomerIntelligenceUpdate({
          documents: files,
          techStack: result.extractedTechStack || [],
          competitors: result.extractedCompetitors || [],
          painPoints: result.extractedPainPoints || []
        });
        
        setValidationMessages(['Documents processed successfully!']);
      } else {
        setValidationMessages(['Failed to process documents. Please try again.']);
      }
    } catch (error) {
      logger.error('Document processing failed', {
        error: error instanceof Error ? error : new Error(String(error)),
        component: 'onboarding'
      });
      setValidationMessages(['Error processing documents. Please try again.']);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAgentValidation = async () => {
    setIsProcessing(true);
    try {
      // Test agent understanding with sample questions
      const testQuestions = [
        {
          type: 'glossary',
          question: 'What is a unified API?',
          expectedContext: 'stackone'
        },
        {
          type: 'competitive',
          question: `How does StackOne compare to ${progress.customerIntelligence.competitors[0] || 'Zapier'}?`,
          expectedContext: 'competitive_intelligence'
        },
        {
          type: 'coaching',
          question: 'How should I handle objections about integration complexity?',
          expectedContext: 'objection_handling'
        }
      ];

      const testResults = { glossaryTest: false, competitiveTest: false, coachingTest: false };
      const messages: string[] = [];

      for (const test of testQuestions) {
        const response = await fetch('/api/agent/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: test.question,
            personality: progress.selectedPersonality,
            customerContext: progress.customerIntelligence
          })
        });

        if (response.ok) {
          const result = await response.json();
          if (test.type === 'glossary') {
            testResults.glossaryTest = result.contextuallyRelevant;
            messages.push(testResults.glossaryTest ? 
              '✅ Glossary understanding: Excellent' : 
              '⚠️ Glossary understanding: Needs improvement'
            );
          } else if (test.type === 'competitive') {
            testResults.competitiveTest = result.contextuallyRelevant;
            messages.push(testResults.competitiveTest ? 
              '✅ Competitive intelligence: Excellent' : 
              '⚠️ Competitive intelligence: Needs improvement'
            );
          } else if (test.type === 'coaching') {
            testResults.coachingTest = result.contextuallyRelevant;
            messages.push(testResults.coachingTest ? 
              '✅ Coaching capability: Excellent' : 
              '⚠️ Coaching capability: Needs improvement'
            );
          }
        }
      }

      setProgress(prev => ({
        ...prev,
        testResults
      }));

      setValidationMessages(messages);

    } catch (error) {
      logger.error('Agent validation failed', {
        error: error instanceof Error ? error : new Error(String(error)),
        component: 'onboarding'
      });
      setValidationMessages(['Validation failed. Please try again.']);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompleteOnboarding = async () => {
    try {
      await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personality: progress.selectedPersonality,
          customerIntelligence: progress.customerIntelligence,
          testResults: progress.testResults
        })
      });

      logger.info('Onboarding completed', {
        userId: 'current-user',
        personality: progress.selectedPersonality,
        component: 'onboarding'
      });

      // Redirect to main agent interface
      window.location.href = '/dashboard';
    } catch (error) {
      logger.error('Failed to complete onboarding', {
        error: error instanceof Error ? error : new Error(String(error)),
        component: 'onboarding'
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center justify-between mb-8">
        {progress.steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step.completed ? 'bg-green-500 text-white' :
              index === progress.currentStep ? 'bg-blue-500 text-white' :
              'bg-gray-200 text-gray-600'
            }`}>
              {step.completed ? '✓' : index + 1}
            </div>
            {index < progress.steps.length - 1 && (
              <div className={`w-12 h-1 mx-2 ${
                step.completed ? 'bg-green-500' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{currentStep.title}</CardTitle>
          <p className="text-gray-600">{currentStep.description}</p>
        </CardHeader>
        <CardContent>
          {/* Step content based on current step */}
          {currentStep.id === 'welcome' && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Welcome to StackOne's AE Productivity Agent!</h3>
                <p className="text-gray-600 mb-6">
                  Your AI-powered sales companion is here to help you master StackOne's unified API positioning, 
                  handle complex integration objections, and accelerate your sales success.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">🎯 Contextual Intelligence</h4>
                    <p className="text-sm text-gray-600">Get customer-specific insights and competitive positioning</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">🧠 Smart Coaching</h4>
                    <p className="text-sm text-gray-600">Practice objection handling with AI personalities</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">🔗 Tool Integration</h4>
                    <p className="text-sm text-gray-600">Seamless integration with Attio CRM and GoLinks</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep.id === 'personality' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Choose Your Agent Personality</h3>
              <PersonalitySelector
                selectedPersonality={progress.selectedPersonality}
                onPersonalityChange={handlePersonalitySelect}
                showPreview={true}
              />
            </div>
          )}

          {currentStep.id === 'customer_intel' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Upload Customer Intelligence</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="domain">Primary Customer Domain</Label>
                    <Input
                      id="domain"
                      placeholder="e.g., acme-corp.com"
                      value={progress.customerIntelligence.domain}
                      onChange={(e) => handleCustomerIntelligenceUpdate({ domain: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="industry">Industry</Label>
                    <Input
                      id="industry"
                      placeholder="e.g., Financial Services, Healthcare"
                      value={progress.customerIntelligence.industry}
                      onChange={(e) => handleCustomerIntelligenceUpdate({ industry: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <DocumentFilePicker
                    onFilesSelected={handleDocumentUpload}
                    acceptedTypes={['.pdf', '.docx', '.txt', '.md']}
                    maxFiles={10}
                    title="Upload Customer Documents"
                    description="PDFs, presentations, technical docs, etc."
                  />
                </div>
              </div>

              {progress.customerIntelligence.techStack.length > 0 && (
                <div>
                  <Label>Detected Tech Stack</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {progress.customerIntelligence.techStack.map((tech, index) => (
                      <Badge key={index} variant="secondary">{tech}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep.id === 'stackone_context' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">StackOne Market Context</h3>
              <div className="prose max-w-none">
                <p>
                  StackOne operates in the rapidly evolving unified API/integration market. Here's what you need to know:
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">🎯 Our Positioning</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-sm space-y-2">
                        <li>• Foundation for context-aware AI agents</li>
                        <li>• Unified access to enterprise systems like Workday</li>
                        <li>• Handles complex authentication & permissions</li>
                        <li>• Enables real-time data access for AI agents</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">⚔️ Key Competitors</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-sm space-y-2">
                        <li>• <strong>Zapier:</strong> Workflow automation, not AI-ready</li>
                        <li>• <strong>MuleSoft:</strong> Enterprise, but complex & expensive</li>
                        <li>• <strong>Workato:</strong> Similar space, less AI focus</li>
                        <li>• <strong>Direct APIs:</strong> Complex, maintenance-heavy</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Alert>
                  <AlertDescription>
                    <strong>Key Insight:</strong> Customers can't build effective AI agents without reliable, 
                    unified access to their business data. StackOne is the foundation that makes context-aware 
                    agents possible.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          )}

          {currentStep.id === 'validation' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Test Your Agent</h3>
              <p className="text-gray-600 mb-4">
                Let's validate that your agent understands your customer context and can provide relevant guidance.
              </p>
              
              <Button 
                onClick={handleAgentValidation} 
                disabled={isProcessing}
                className="mb-4"
              >
                {isProcessing ? 'Testing Agent...' : 'Run Validation Tests'}
              </Button>

              {validationMessages.length > 0 && (
                <div className="space-y-2">
                  {validationMessages.map((message, index) => (
                    <Alert key={index}>
                      <AlertDescription>{message}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep.id === 'integration' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Connect Your Tools</h3>
              <p className="text-gray-600 mb-6">
                Your agent is ready! Here's how to access it in your daily workflow:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">🔗 Attio CRM Integration</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Your agent will appear directly in Attio deal pages with contextual intelligence.
                    </p>
                    <Button variant="outline" size="sm">
                      Open Attio Integration Guide
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">🚀 GoLinks Access</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Quick access to resources via go/ links suggested by your agent.
                    </p>
                    <Button variant="outline" size="sm">
                      View GoLinks Setup
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Ready to go!</strong> Your agent is configured with your customer context and 
                  {progress.selectedPersonality === 'jonny_sales' ? ' Jonny Sales' : ' Standard Agent'} personality. 
                  Start asking questions and get contextual sales guidance!
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => setProgress(prev => ({ ...prev, currentStep: Math.max(0, prev.currentStep - 1) }))}
              disabled={progress.currentStep === 0}
            >
              Previous
            </Button>

            {progress.currentStep === progress.steps.length - 1 ? (
              <Button onClick={handleCompleteOnboarding}>
                Complete Onboarding
              </Button>
            ) : (
              <Button onClick={handleNextStep}>
                Next
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}