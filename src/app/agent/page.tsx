/**
 * Main Agent Page - Production-ready integrated experience
 */

import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { AgentDashboard } from '@/components/agent/AgentDashboard';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/utils/logger';

export const metadata: Metadata = {
  title: 'AE Productivity Agent | StackOne',
  description: 'Your AI-powered sales companion for StackOne AEs',
};

interface AgentPageProps {
  searchParams: {
    deal_id?: string;
    personality?: 'standard' | 'jonny_sales';
  };
}

export default async function AgentPage({ searchParams }: AgentPageProps) {
  // Authentication check
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/auth/signin');
  }

  const userId = session.user.id;

  try {
    // Get user preferences and context
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        preferences: true,
        customerIntelligence: true
      }
    });

    if (!user) {
      logger.error('User not found', { userId, component: 'agent-page' });
      redirect('/auth/signin');
    }

    // Check if user has completed onboarding
    if (!user.onboardingCompleted) {
      redirect('/onboarding');
    }

    // Get current deal context if deal_id is provided
    let currentDeal = null;
    if (searchParams.deal_id) {
      try {
        // In a real implementation, this would fetch from Attio API
        currentDeal = {
          id: searchParams.deal_id,
          stage: 'discovery', // This would come from Attio
          competitors: ['Zapier', 'MuleSoft'], // This would come from Attio
          accountId: 'account-123' // This would come from Attio
        };
      } catch (error) {
        logger.warn('Failed to fetch deal context', {
          dealId: searchParams.deal_id,
          userId,
          error: error instanceof Error ? error : new Error(String(error)),
          component: 'agent-page'
        });
      }
    }

    // Prepare customer context
    const customerContext = user.customerIntelligence ? {
      domain: user.customerIntelligence.primaryDomain,
      industry: user.customerIntelligence.industry,
      techStack: user.customerIntelligence.techStack
    } : undefined;

    // Determine personality preference
    const personality = searchParams.personality || 
                       user.preferences?.agentPersonality || 
                       'standard';

    // Log agent session start
    logger.agentInteraction('Agent session started', {
      userId,
      personality,
      hasDealContext: !!currentDeal,
      hasCustomerContext: !!customerContext,
      component: 'agent-page'
    });

    return (
      <div className="min-h-screen bg-gray-50">
        <AgentDashboard
          userId={userId}
          initialPersonality={personality as 'standard' | 'jonny_sales'}
          currentDeal={currentDeal}
          customerContext={customerContext}
        />
      </div>
    );

  } catch (error) {
    logger.error('Failed to load agent page', {
      error: error instanceof Error ? error : new Error(String(error)),
      userId,
      component: 'agent-page'
    });

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Something went wrong
          </h1>
          <p className="text-gray-600 mb-6">
            We encountered an issue loading your agent. Please try again.
          </p>
          <a
            href="/dashboard"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }
}