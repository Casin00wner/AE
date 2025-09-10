/**
 * Comprehensive Test Setup
 * Global test configuration and utilities for the AE Productivity Agent test suite
 */

import { vi } from 'vitest';

// Global test environment setup
beforeEach(() => {
  // Clear all mocks before each test
  vi.clearAllMocks();
  
  // Set consistent test environment
  process.env.NODE_ENV = 'test';
  process.env.ATTIO_ENABLED = 'true';
  process.env.ATTIO_API_KEY = 'test-api-key';
  process.env.ATTIO_BASE_URL = 'https://api.attio.com';
  process.env.GOLINKS_ENABLED = 'true';
  process.env.SALES_INTEL_ENABLED = 'true';
});

// Global test utilities
global.testUtils = {
  // Create consistent test user
  createTestUser: (id: string = 'test-user') => ({
    id,
    name: 'Test User',
    email: `${id}@stackone.com`,
    team: 'enterprise'
  }),

  // Create consistent test opportunity
  createTestOpportunity: (id: string = 'test-opp') => ({
    id,
    name: 'Test Opportunity',
    stage: 'discovery',
    account: {
      name: 'Test Corp',
      domain: 'testcorp.com',
      industry: 'Technology'
    },
    competitors: ['MuleSoft'],
    contacts: [{
      id: 'contact-123',
      firstName: 'John',
      lastName: 'Doe',
      title: 'CTO',
      email: 'john@testcorp.com'
    }]
  }),

  // Create consistent sales context
  createSalesContext: (overrides = {}) => ({
    dealStage: 'discovery',
    questionType: 'general',
    aeId: 'test-user',
    ...overrides
  }),

  // Performance measurement utility
  measurePerformance: async (fn: () => Promise<any>, maxTime: number = 1000) => {
    const start = Date.now();
    const result = await fn();
    const duration = Date.now() - start;
    
    expect(duration).toBeLessThan(maxTime);
    return { result, duration };
  },

  // Wait utility for async operations
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Generate test data
  generateTestTerms: (count: number = 10) => {
    const terms = [];
    for (let i = 0; i < count; i++) {
      terms.push({
        name: `test-term-${i}`,
        definition: `Definition for test term ${i}`,
        category: `category-${i % 3}`,
        tags: [`tag-${i % 2}`, 'common-tag'],
        examples: [`Example for term ${i}`]
      });
    }
    return terms;
  },

  // Generate test GoLinks
  generateTestGoLinks: (count: number = 10) => {
    const links = [];
    const categories = ['competitive', 'technical', 'process'];
    const contexts = ['discovery', 'demo', 'proposal'];
    
    for (let i = 0; i < count; i++) {
      links.push({
        shortName: `test-link-${i}`,
        fullUrl: `https://example.com/link-${i}`,
        description: `Test link ${i}`,
        category: categories[i % categories.length],
        relevantContexts: [contexts[i % contexts.length], 'all'],
        tags: [`tag-${i}`, 'test']
      });
    }
    return links;
  }
};

// Mock console methods in test environment to reduce noise
const originalConsole = { ...console };
global.console = {
  ...console,
  log: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: originalConsole.error // Keep error for debugging
};

// Global error handler for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Performance monitoring
let testStartTime: number;

beforeEach(() => {
  testStartTime = Date.now();
});

afterEach(() => {
  const testDuration = Date.now() - testStartTime;
  
  // Log slow tests (over 5 seconds)
  if (testDuration > 5000) {
    console.warn(`Slow test detected: ${testDuration}ms`);
  }
});

// Memory monitoring for performance tests
global.getMemoryUsage = () => {
  const usage = process.memoryUsage();
  return {
    heapUsed: Math.round(usage.heapUsed / 1024 / 1024), // MB
    heapTotal: Math.round(usage.heapTotal / 1024 / 1024), // MB
    external: Math.round(usage.external / 1024 / 1024), // MB
    rss: Math.round(usage.rss / 1024 / 1024) // MB
  };
};

// Test data cleanup utility
global.cleanupTestData = async () => {
  // In a real implementation, this would clean up test database records
  // For now, just clear any in-memory caches
  vi.clearAllMocks();
};

// Declare global types for TypeScript
declare global {
  var testUtils: {
    createTestUser: (id?: string) => any;
    createTestOpportunity: (id?: string) => any;
    createSalesContext: (overrides?: any) => any;
    measurePerformance: (fn: () => Promise<any>, maxTime?: number) => Promise<{ result: any; duration: number }>;
    wait: (ms: number) => Promise<void>;
    generateTestTerms: (count?: number) => any[];
    generateTestGoLinks: (count?: number) => any[];
  };
  var getMemoryUsage: () => {
    heapUsed: number;
    heapTotal: number;
    external: number;
    rss: number;
  };
  var cleanupTestData: () => Promise<void>;
}