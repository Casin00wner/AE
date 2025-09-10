/**
 * Health check endpoint for monitoring and load balancers
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/utils/logger';

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    database: 'healthy' | 'unhealthy';
    redis?: 'healthy' | 'unhealthy';
    external_apis: {
      stackone: 'healthy' | 'unhealthy' | 'unknown';
      attio: 'healthy' | 'unhealthy' | 'unknown';
      sales_intelligence: 'healthy' | 'unhealthy' | 'unknown';
    };
  };
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
}

const startTime = Date.now();

export async function GET(request: NextRequest): Promise<NextResponse> {
  const start = Date.now();
  
  try {
    // Check database connectivity
    const dbStatus = await checkDatabase();
    
    // Check external services (non-blocking)
    const externalStatus = await checkExternalServices();
    
    // Get memory usage
    const memoryUsage = process.memoryUsage();
    const memory = {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
      percentage: Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100)
    };

    const healthStatus: HealthStatus = {
      status: dbStatus === 'healthy' ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      version: process.env.APP_VERSION || '1.0.0',
      services: {
        database: dbStatus,
        external_apis: externalStatus
      },
      uptime: Date.now() - startTime,
      memory
    };

    const responseTime = Date.now() - start;
    
    // Log health check (only if unhealthy to avoid spam)
    if (healthStatus.status === 'unhealthy') {
      logger.warn('Health check failed', {
        component: 'health-check',
        status: healthStatus,
        responseTime
      });
    }

    return NextResponse.json(healthStatus, {
      status: healthStatus.status === 'healthy' ? 200 : 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-Response-Time': `${responseTime}ms`
      }
    });

  } catch (error) {
    logger.error('Health check error', {
      error: error instanceof Error ? error : new Error(String(error)),
      component: 'health-check'
    });

    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed'
      },
      { status: 503 }
    );
  }
}

async function checkDatabase(): Promise<'healthy' | 'unhealthy'> {
  try {
    // Simple query to check database connectivity
    await prisma.$queryRaw`SELECT 1`;
    return 'healthy';
  } catch (error) {
    logger.error('Database health check failed', {
      error: error instanceof Error ? error : new Error(String(error)),
      component: 'health-check-db'
    });
    return 'unhealthy';
  }
}

async function checkExternalServices(): Promise<HealthStatus['services']['external_apis']> {
  const results = await Promise.allSettled([
    checkStackOneAPI(),
    checkAttioAPI(),
    checkSalesIntelligenceAPIs()
  ]);

  return {
    stackone: results[0].status === 'fulfilled' ? results[0].value : 'unknown',
    attio: results[1].status === 'fulfilled' ? results[1].value : 'unknown',
    sales_intelligence: results[2].status === 'fulfilled' ? results[2].value : 'unknown'
  };
}

async function checkStackOneAPI(): Promise<'healthy' | 'unhealthy' | 'unknown'> {
  if (!process.env.STACKONE_API_KEY) {
    return 'unknown';
  }

  try {
    const response = await fetch('https://api.stackone.com/v1/health', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.STACKONE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(5000) // 5 second timeout
    });

    return response.ok ? 'healthy' : 'unhealthy';
  } catch (error) {
    return 'unhealthy';
  }
}

async function checkAttioAPI(): Promise<'healthy' | 'unhealthy' | 'unknown'> {
  if (!process.env.ATTIO_API_KEY) {
    return 'unknown';
  }

  try {
    const response = await fetch('https://api.attio.com/v2/workspaces', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.ATTIO_API_KEY}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(5000)
    });

    return response.ok ? 'healthy' : 'unhealthy';
  } catch (error) {
    return 'unhealthy';
  }
}

async function checkSalesIntelligenceAPIs(): Promise<'healthy' | 'unhealthy' | 'unknown'> {
  // Check if any sales intelligence API keys are configured
  const hasZoomInfo = !!process.env.ZOOMINFO_API_KEY;
  const hasCognism = !!process.env.COGNISM_API_KEY;
  const hasApollo = !!process.env.APOLLO_API_KEY;

  if (!hasZoomInfo && !hasCognism && !hasApollo) {
    return 'unknown';
  }

  // For now, return healthy if at least one is configured
  // In production, you might want to actually test the APIs
  return 'healthy';
}