import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ZoomInfoProvider } from '../providers/zoominfo';
import { ZoomInfoCompanyResponse, ZoomInfoTechnology } from '../types';

// Mock fetch
global.fetch = vi.fn();

describe('ZoomInfoProvider', () => {
  let provider: ZoomInfoProvider;
  const mockApiKey = 'test-zoominfo-key';

  beforeEach(() => {
    vi.clearAllMocks();
    provider = new ZoomInfoProvider({ apiKey: mockApiKey });
  });

  describe('getCompanyProfile', () => {
    it('should fetch and transform company profile', async () => {
      const mockResponse: { data: ZoomInfoCompanyResponse[] } = {
        data: [{
          id: 'zi-123',
          companyName: 'Test Corp',
          website: 'testcorp.com',
          industry: 'Software',
          subIndustry: 'SaaS',
          revenue: '$10M-50M',
          employees: '201-500',
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          technologies: [],
        }],
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await provider.getCompanyProfile('testcorp.com');

      expect(result).toEqual({
        id: 'zi-123',
        name: 'Test Corp',
        domain: 'testcorp.com',
        industry: 'Software',
        size: '201-500',
        revenue: '$10M-50M',
        location: {
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
        },
        description: 'Software company based in San Francisco, CA',
        website: 'testcorp.com',
      });

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/search/company'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockApiKey}`,
          }),
        })
      );
    });

    it('should return null if no company found', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await provider.getCompanyProfile('nonexistent.com');

      expect(result).toBeNull();
    });

    it('should handle API errors gracefully', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      } as Response);

      const result = await provider.getCompanyProfile('testcorp.com');

      expect(result).toBeNull();
    });
  });

  describe('getTechStack', () => {
    it('should fetch and transform technology stack', async () => {
      const mockTechnologies: { data: ZoomInfoTechnology[] } = {
        data: [
          {
            name: 'Workday',
            category: 'HRIS',
            vendor: 'Workday Inc.',
            confidence: 0.9,
            installDate: '2023-01-15',
          },
          {
            name: 'Salesforce',
            category: 'CRM',
            vendor: 'Salesforce',
            confidence: 0.85,
          },
        ],
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTechnologies),
      } as Response);

      const result = await provider.getTechStack('testcorp.com');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'Workday',
        category: 'HRIS',
        vendor: 'Workday Inc.',
        confidence: 0.9,
        firstSeen: new Date('2023-01-15'),
        usage: 'active',
      });
      expect(result[1]).toEqual({
        name: 'Salesforce',
        category: 'CRM',
        vendor: 'Salesforce',
        confidence: 0.85,
        firstSeen: undefined,
        usage: 'active',
      });
    });

    it('should return empty array if no technologies found', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await provider.getTechStack('testcorp.com');

      expect(result).toEqual([]);
    });
  });

  describe('getTriggerEvents', () => {
    it('should fetch and transform trigger events', async () => {
      const mockEvents = {
        data: [
          {
            id: 'event-1',
            title: 'Company announces Workday integration',
            description: 'Planning to integrate Workday with existing systems',
            date: '2024-01-15',
            category: 'technology',
          },
          {
            id: 'event-2',
            title: 'Series B funding round',
            description: 'Raised $50M in Series B',
            date: '2024-01-10',
            category: 'funding',
          },
        ],
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      } as Response);

      const result = await provider.getTriggerEvents('company-123');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(
        expect.objectContaining({
          type: 'technology_adoption',
          title: 'Company announces Workday integration',
          priority: 'high', // Should be high due to 'workday' and 'integration' keywords
          source: 'ZoomInfo',
        })
      );
      expect(result[1]).toEqual(
        expect.objectContaining({
          type: 'funding_round',
          title: 'Series B funding round',
          source: 'ZoomInfo',
        })
      );
    });

    it('should filter events by date range', async () => {
      const mockEvents = {
        data: [
          {
            id: 'event-1',
            title: 'Recent event',
            description: 'Recent activity',
            date: '2024-01-15',
            category: 'technology',
          },
          {
            id: 'event-2',
            title: 'Old event',
            description: 'Old activity',
            date: '2023-01-15',
            category: 'funding',
          },
        ],
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockEvents),
      } as Response);

      const result = await provider.getTriggerEvents('company-123', {
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-12-31'),
        },
      });

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Recent event');
    });
  });

  describe('seniority determination', () => {
    it('should correctly identify C-level executives', () => {
      const titles = ['CEO', 'CTO', 'CIO', 'President', 'Founder'];
      
      titles.forEach(title => {
        const seniority = (provider as any).determineSeniority(title);
        expect(seniority).toBe('c-level');
      });
    });

    it('should correctly identify executive level', () => {
      const titles = ['VP Engineering', 'Vice President of Sales', 'Director of IT', 'Head of Product'];
      
      titles.forEach(title => {
        const seniority = (provider as any).determineSeniority(title);
        expect(seniority).toBe('executive');
      });
    });

    it('should correctly identify senior level', () => {
      const titles = ['Senior Engineer', 'Lead Developer', 'Principal Architect', 'Engineering Manager'];
      
      titles.forEach(title => {
        const seniority = (provider as any).determineSeniority(title);
        expect(seniority).toBe('senior');
      });
    });

    it('should correctly identify entry level', () => {
      const titles = ['Junior Developer', 'Associate Engineer', 'Coordinator', 'Assistant'];
      
      titles.forEach(title => {
        const seniority = (provider as any).determineSeniority(title);
        expect(seniority).toBe('entry');
      });
    });

    it('should default to mid level for unclear titles', () => {
      const seniority = (provider as any).determineSeniority('Software Engineer');
      expect(seniority).toBe('mid');
    });
  });

  describe('trigger priority calculation', () => {
    it('should assign high priority to integration-related triggers', () => {
      const trigger = {
        title: 'Workday Integration Project',
        description: 'Company planning API integration with Workday',
      };

      const priority = (provider as any).calculateTriggerPriority(trigger);
      expect(priority).toBe('high');
    });

    it('should assign medium priority to technology-related triggers', () => {
      const trigger = {
        title: 'New Technology Adoption',
        description: 'Company adopting new software platform',
      };

      const priority = (provider as any).calculateTriggerPriority(trigger);
      expect(priority).toBe('medium');
    });

    it('should assign low priority to unrelated triggers', () => {
      const trigger = {
        title: 'Office Relocation',
        description: 'Company moving to new office space',
      };

      const priority = (provider as any).calculateTriggerPriority(trigger);
      expect(priority).toBe('low');
    });
  });
});