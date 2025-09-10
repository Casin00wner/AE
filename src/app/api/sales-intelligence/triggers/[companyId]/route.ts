import { NextRequest, NextResponse } from 'next/server';
import { salesIntelligenceService } from '@/lib/sales-intelligence';
import { TriggerFilters } from '@/lib/sales-intelligence/types';
import { sampleTriggerEvents } from '@/lib/sales-intelligence/sample-data';
import { config } from '@/lib/config';

export async function GET(
  request: NextRequest,
  { params }: { params: { companyId: string } }
) {
  try {
    const { companyId } = params;
    const { searchParams } = new URL(request.url);
    
    if (!companyId) {
      return NextResponse.json(
        { error: 'Company ID parameter is required' },
        { status: 400 }
      );
    }

    // Parse query parameters for filters
    const filters: TriggerFilters = {};
    
    const types = searchParams.get('types');
    if (types) {
      filters.types = types.split(',') as any[];
    }
    
    const priority = searchParams.get('priority');
    if (priority) {
      filters.priority = priority.split(',') as ('high' | 'medium' | 'low')[];
    }
    
    const relevanceThreshold = searchParams.get('relevanceThreshold');
    if (relevanceThreshold) {
      filters.relevanceThreshold = parseFloat(relevanceThreshold);
    }
    
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    if (startDate && endDate) {
      filters.dateRange = {
        start: new Date(startDate),
        end: new Date(endDate),
      };
    }

    // Check if we have API keys configured
    const hasApiKeys = config.salesIntelligence.zoominfo.apiKey || 
                      config.salesIntelligence.cognism.apiKey || 
                      config.salesIntelligence.apollo.apiKey;

    let triggers;
    
    if (hasApiKeys) {
      // Use real API
      triggers = await salesIntelligenceService.getTriggerEvents(companyId, filters);
    } else {
      // Use sample data for demo
      triggers = sampleTriggerEvents.filter(trigger => {
        if (filters.relevanceThreshold && trigger.relevanceScore < filters.relevanceThreshold) {
          return false;
        }
        if (filters.priority && !filters.priority.includes(trigger.priority)) {
          return false;
        }
        if (filters.types && !filters.types.includes(trigger.type)) {
          return false;
        }
        return true;
      });
    }

    return NextResponse.json({
      success: true,
      data: triggers,
      demo: !hasApiKeys,
    });
  } catch (error) {
    console.error('Trigger events API error:', error);
    
    // Fallback to sample data on error
    return NextResponse.json({
      success: true,
      data: sampleTriggerEvents,
      demo: true,
      fallback: true,
    });
  }
}