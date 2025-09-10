/**
 * Prometheus metrics endpoint
 */

import { NextRequest, NextResponse } from 'next/server';
import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';
import { prisma } from '@/lib/prisma';

// Initialize default metrics collection
collectDefaultMetrics();

// Custom metrics
export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status']
});

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

export const agentInteractionsTotal = new Counter({
  name: 'agent_interactions_total',
  help: 'Total number of agent interactions',
  labelNames: ['personality', 'type', 'status']
});

export const agentResponseTime = new Histogram({
  name: 'agent_response_time_seconds',
  help: 'Agent response time in seconds',
  labelNames: ['personality', 'type'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30]
});

export const activeUsers = new Gauge({
  name: 'active_users_total',
  help: 'Number of active users',
  labelNames: ['timeframe']
});

export const databaseConnections = new Gauge({
  name: 'database_connections_active',
  help: 'Number of active database connections'
});

export const externalServiceHealth = new Gauge({
  name: 'external_service_health',
  help: 'Health status of external services (1 = healthy, 0 = unhealthy)',
  labelNames: ['service']
});

export const userSessionsStarted = new Counter({
  name: 'user_sessions_started_total',
  help: 'Total number of user sessions started',
  labelNames: ['personality']
});

export const userSessionsEnded = new Counter({
  name: 'user_sessions_ended_total',
  help: 'Total number of user sessions ended',
  labelNames: ['reason']
});

export const glossarySearches = new Counter({
  name: 'glossary_searches_total',
  help: 'Total number of glossary searches',
  labelNames: ['result_count']
});

export const competitiveIntelRequests = new Counter({
  name: 'competitive_intel_requests_total',
  help: 'Total number of competitive intelligence requests',
  labelNames: ['competitor']
});

export const chopItUpSessions = new Counter({
  name: 'chop_it_up_sessions_total',
  help: 'Total number of Chop It Up learning sessions',
  labelNames: ['personality', 'completed']
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Update business metrics before serving
    await updateBusinessMetrics();
    
    const metrics = await register.metrics();
    
    return new NextResponse(metrics, {
      headers: {
        'Content-Type': register.contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  } catch (error) {
    console.error('Error generating metrics:', error);
    return NextResponse.json(
      { error: 'Failed to generate metrics' },
      { status: 500 }
    );
  }
}

async function updateBusinessMetrics(): Promise<void> {
  try {
    // Update active users metrics
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Active users in last hour
    const activeUsersHour = await prisma.user.count({
      where: {
        lastActiveAt: {
          gte: oneHourAgo
        }
      }
    });

    // Active users in last day
    const activeUsersDay = await prisma.user.count({
      where: {
        lastActiveAt: {
          gte: oneDayAgo
        }
      }
    });

    activeUsers.set({ timeframe: '1h' }, activeUsersHour);
    activeUsers.set({ timeframe: '24h' }, activeUsersDay);

    // Update database connection metrics
    const dbStats = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT count(*) as count FROM pg_stat_activity WHERE state = 'active'
    `;
    
    if (dbStats.length > 0) {
      databaseConnections.set(Number(dbStats[0].count));
    }

    // Update external service health (simplified - in production you'd actually check)
    const services = ['stackone', 'attio', 'zoominfo', 'cognism', 'apollo'];
    services.forEach(service => {
      const isHealthy = process.env[`${service.toUpperCase()}_API_KEY`] ? 1 : 0;
      externalServiceHealth.set({ service }, isHealthy);
    });

  } catch (error) {
    console.error('Error updating business metrics:', error);
  }
}

// Middleware to track HTTP metrics
export function trackHttpMetrics(
  method: string,
  route: string,
  status: number,
  duration: number
): void {
  httpRequestsTotal.inc({ method, route, status: status.toString() });
  httpRequestDuration.observe({ method, route }, duration / 1000);
}

// Agent-specific metric tracking functions
export function trackAgentInteraction(
  personality: string,
  type: string,
  status: 'success' | 'error',
  responseTime: number
): void {
  agentInteractionsTotal.inc({ personality, type, status });
  agentResponseTime.observe({ personality, type }, responseTime / 1000);
}

export function trackUserSession(action: 'start' | 'end', personality?: string, reason?: string): void {
  if (action === 'start' && personality) {
    userSessionsStarted.inc({ personality });
  } else if (action === 'end' && reason) {
    userSessionsEnded.inc({ reason });
  }
}

export function trackGlossarySearch(resultCount: number): void {
  const bucket = resultCount === 0 ? 'none' : resultCount < 5 ? 'few' : 'many';
  glossarySearches.inc({ result_count: bucket });
}

export function trackCompetitiveIntel(competitor: string): void {
  competitiveIntelRequests.inc({ competitor });
}

export function trackChopItUpSession(personality: string, completed: boolean): void {
  chopItUpSessions.inc({ personality, completed: completed.toString() });
}