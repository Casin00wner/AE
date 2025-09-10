import { describe, it, expect } from 'vitest';
import { SalesIntelligenceService } from '../service';

describe('Sales Intelligence Integration', () => {
  it('should initialize service without API keys', () => {
    const service = new SalesIntelligenceService({
      enabledProviders: [],
      cacheTimeout: 60,
      rateLimits: { zoominfo: 100, cognism: 50, apollo: 200 },
    });
    
    expect(service).toBeDefined();
  });

  it('should handle missing company gracefully', async () => {
    const service = new SalesIntelligenceService({
      enabledProviders: [],
      cacheTimeout: 60,
      rateLimits: { zoominfo: 100, cognism: 50, apollo: 200 },
    });

    await expect(service.getCompanyTechStack('nonexistent.com')).rejects.toThrow();
  });
});