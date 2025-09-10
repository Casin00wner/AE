/**
 * Agent testing endpoint for onboarding validation
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { agentIntegration, AgentContext } from '@/lib/agent/integration';
import { logger } from '@/lib/utils/logger';
import { trackAgentInteraction } from '@/app/api/metrics/route';

interface TestRequest {
  question: string;
  personality: 'standard' | 'jonny_sales';
  customerContext?: {
    domain: string;
    industry: string;
    techStack: string[];
  };
}

interface TestResponse {
  response: string;
  contextuallyRelevant: boolean;
  confidence: number;
  testPassed: boolean;
  feedback: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now();
  
  try {
    // Authentication check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body: TestRequest = await request.json();
    const { question, personality, customerContext } = body;

    // Validate request
    if (!question || !personality) {
      return NextResponse.json(
        { error: 'Missing required fields: question, personality' },
        { status: 400 }
      );
    }

    // Create agent context for testing
    const context: AgentContext = {
      userId: session.user.id,
      personality,
      customerContext,
      sessionType: 'onboarding'
    };

    // Get agent response
    const agentResponse = await agentIntegration.handleAgentQuery(question, context);

    // Evaluate response quality
    const evaluation = await evaluateResponse(question, agentResponse.content, customerContext);

    const testResponse: TestResponse = {
      response: agentResponse.content,
      contextuallyRelevant: evaluation.contextuallyRelevant,
      confidence: evaluation.confidence,
      testPassed: evaluation.testPassed,
      feedback: evaluation.feedback
    };

    // Track metrics
    const responseTime = Date.now() - startTime;
    trackAgentInteraction(
      personality,
      'test',
      evaluation.testPassed ? 'success' : 'error',
      responseTime
    );

    logger.agentInteraction('Agent test completed', {
      userId: session.user.id,
      question: question.substring(0, 100),
      personality,
      testPassed: evaluation.testPassed,
      confidence: evaluation.confidence,
      responseTime,
      component: 'agent-test'
    });

    return NextResponse.json(testResponse);

  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    logger.agentError('Agent test failed', error instanceof Error ? error : new Error(String(error)), {
      userId: 'unknown',
      responseTime,
      component: 'agent-test'
    });

    trackAgentInteraction('unknown', 'test', 'error', responseTime);

    return NextResponse.json(
      { 
        error: 'Internal server error',
        response: 'I encountered an issue during testing. Please try again.',
        contextuallyRelevant: false,
        confidence: 0,
        testPassed: false,
        feedback: 'Test failed due to system error'
      },
      { status: 500 }
    );
  }
}

/**
 * Evaluate the quality and relevance of an agent response
 */
async function evaluateResponse(
  question: string,
  response: string,
  customerContext?: {
    domain: string;
    industry: string;
    techStack: string[];
  }
): Promise<{
  contextuallyRelevant: boolean;
  confidence: number;
  testPassed: boolean;
  feedback: string;
}> {
  const lowerQuestion = question.toLowerCase();
  const lowerResponse = response.toLowerCase();

  let score = 0;
  let maxScore = 0;
  const feedback: string[] = [];

  // Test 1: Basic response quality
  maxScore += 20;
  if (response.length > 50 && response.length < 1000) {
    score += 20;
    feedback.push('✅ Response length is appropriate');
  } else {
    feedback.push('⚠️ Response length could be improved');
  }

  // Test 2: StackOne context awareness
  maxScore += 25;
  const stackoneTerms = ['stackone', 'unified api', 'integration', 'workday', 'api'];
  const stackoneMatches = stackoneTerms.filter(term => lowerResponse.includes(term));
  
  if (stackoneMatches.length >= 2) {
    score += 25;
    feedback.push('✅ Shows strong StackOne context awareness');
  } else if (stackoneMatches.length >= 1) {
    score += 15;
    feedback.push('✅ Shows some StackOne context awareness');
  } else {
    feedback.push('⚠️ Could better incorporate StackOne context');
  }

  // Test 3: Question relevance
  maxScore += 25;
  if (lowerQuestion.includes('unified api') && lowerResponse.includes('unified')) {
    score += 25;
    feedback.push('✅ Directly addresses unified API concepts');
  } else if (lowerQuestion.includes('competitor') && (lowerResponse.includes('zapier') || lowerResponse.includes('mulesoft'))) {
    score += 25;
    feedback.push('✅ Provides relevant competitive information');
  } else if (lowerQuestion.includes('objection') && (lowerResponse.includes('integration') || lowerResponse.includes('complex'))) {
    score += 25;
    feedback.push('✅ Addresses integration complexity objections');
  } else {
    score += 10;
    feedback.push('✅ Provides a relevant response');
  }

  // Test 4: Customer context integration
  maxScore += 15;
  if (customerContext) {
    if (customerContext.industry && lowerResponse.includes(customerContext.industry.toLowerCase())) {
      score += 15;
      feedback.push('✅ Incorporates customer industry context');
    } else if (customerContext.techStack.some(tech => lowerResponse.includes(tech.toLowerCase()))) {
      score += 10;
      feedback.push('✅ References customer tech stack');
    } else {
      feedback.push('⚠️ Could better incorporate customer-specific context');
    }
  } else {
    score += 10; // Partial credit if no customer context provided
  }

  // Test 5: Professional tone and helpfulness
  maxScore += 15;
  const professionalIndicators = ['help', 'assist', 'support', 'guidance', 'recommend'];
  const professionalMatches = professionalIndicators.filter(term => lowerResponse.includes(term));

  if (professionalMatches.length >= 2) {
    score += 15;
    feedback.push('✅ Maintains professional and helpful tone');
  } else if (professionalMatches.length >= 1) {
    score += 10;
    feedback.push('✅ Shows helpfulness');
  } else {
    feedback.push('⚠️ Could be more explicitly helpful');
  }

  const confidence = Math.round((score / maxScore) * 100);
  const contextuallyRelevant = confidence >= 70;
  const testPassed = confidence >= 60;

  return {
    contextuallyRelevant,
    confidence,
    testPassed,
    feedback: feedback.join('\n')
  };
}