import { NextRequest, NextResponse } from 'next/server';
import { salesIntelligenceService } from '@/lib/sales-intelligence';
import { sampleTechStackProfile } from '@/lib/sales-intelligence/sample-data';
import { config } from '@/lib/config';

export async function GET(
  request: NextRequest,
  { params }: { params: { domain: string } }
) {
  try {
    const { domain } = params;
    
    if (!domain) {
      return NextResponse.json(
        { error: 'Domain parameter is required' },
        { status: 400 }
      );
    }

    // Check if we have API keys configured
    const hasApiKeys = config.salesIntelligence.zoominfo.apiKey || 
                      config.salesIntelligence.cognism.apiKey || 
                      config.salesIntelligence.apollo.apiKey;

    let techStack;
    
    if (hasApiKeys) {
      // Use real API
      techStack = await salesIntelligenceService.getCompanyTechStack(domain);
    } else {
      // Use sample data for demo
      techStack = {
        ...sampleTechStackProfile,
        companyName: `Demo Company (${domain})`,
        lastUpdated: new Date(),
      };
    }

    return NextResponse.json({
      success: true,
      data: techStack,
      demo: !hasApiKeys,
    });
  } catch (error) {
    console.error('Sales intelligence API error:', error);
    
    // Fallback to sample data on error
    return NextResponse.json({
      success: true,
      data: {
        ...sampleTechStackProfile,
        companyName: `Demo Company (${params.domain})`,
        lastUpdated: new Date(),
      },
      demo: true,
      fallback: true,
    });
  }
}