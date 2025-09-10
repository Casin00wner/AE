import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SalesIntelligenceService } from '../service';
import { ZoomInfoProvider } from '../providers/zoominfo';
import { CognismProvider } from '../providers/cognism';
import { ApolloProvider } from '../providers/apollo';
import {
  CompanyProfile,
  TechStackProfile,
  ContactProfile,
  BusinessTrigger,
  CompetitiveInsights,
  Technology,
} from '../types';

// Mock the providers
vi.mock('../providers/zoominfo');
vi.mock('../providers/cognism');
vi.mock('../providers/apollo');

describe('SalesIntelligenceService', () => {
  let service: SalesIntelligenceService;
  let mockZoomInfo: vi.Mocked<ZoomInfoProvider>;
  let mockCognism: vi.Mocked<CognismProvider>;
  let mockApollo: vi.Mocked<ApolloProvider>;

  const mockCompanyProfile: CompanyProfile = {
    id: 'company-123',
    name: 'Test Company',
    domain: 'testcompany.com',
    industry: 'Technology',
    size: '201-500',
    revenue: '$10M-50M',
    location: {
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
    },
    description: 'A technology company',
    website: 'https://testcompany.com',
  };

  const mockTechnologies: Technology[] = [
    {
      name: 'Workday',
      category: 'HRIS',
      vendor: 'Workday Inc.',
      confidence: 0.9,
      usage: 'active',
      integrationOpportunity: {
        priority: 'high',
        reason: 'Prime StackOne target - Workday integration complexity is our specialty',
        stackoneRelevance: 0.95,
      },
    },
    {
      name: 'Salesforce',
      category: 'CRM',
      vendor: 'Salesforce',
      confidence: 0.85,
      usage: 'active',
      integrationOpportunity: {
        priority: 'high',
        reason: 'Major CRM integration opportunity',
        stackoneRelevance: 0.85,
      },
    },
    {
      name: 'Zapier',
      category: 'Integration',
      vendor: 'Zapier',
      confidence: 0.7,
      usage: 'active',
      integrationOpportunity: {
        priority: 'medium',
        reason: 'Moderate integration opportunity',
        stackoneRelevance: 0.5,
      },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Create mock instances
    mockZoomInfo = {
      getCompanyProfile: vi.fn(),
      getCompanyProfileById: vi.fn(),
      getTechStack: vi.fn(),
      getContactProfile: vi.fn(),
      getTriggerEvents: vi.fn(),
    } as any;

    mockCognism = {
      getCompanyProfile: vi.fn(),
      getCompanyProfileById: vi.fn(),
      getTechStack: vi.fn(),
      getContactProfile: vi.fn(),
      getTriggerEvents: vi.fn(),
    } as any;

    mockApollo = {
      getCompanyProfile: vi.fn(),
      getCompanyProfileById: vi.fn(),
      getTechStack: vi.fn(),
      getContactProfile: vi.fn(),
      getTriggerEvents: vi.fn(),
    } as any;

    // Mock the constructors
    vi.mocked(ZoomInfoProvider).mockImplementation(() => mockZoomInfo);
    vi.mocked(CognismProvider).mockImplementation(() => mockCognism);
    vi.mocked(ApolloProvider).mockImplementation(() => mockApollo);

    service = new SalesIntelligenceService({
      zoominfo: { apiKey: 'test-zoominfo-key' },
      cognism: { apiKey: 'test-cognism-key' },
      apollo: { apiKey: 'test-apollo-key' },
      enabledProviders: ['zoominfo', 'cognism', 'apollo'],
      cacheTimeout: 1, // 1 minute for testing
      rateLimits: { zoominfo: 100, cognism: 50, apollo: 200 },
    });
  });

  describe('getCompanyTechStack', () => {
    it('should get company tech stack with StackOne relevance scoring', async () => {
      mockZoomInfo.getCompanyProfile.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getTechStack.mockResolvedValue(mockTechnologies);

      const result = await service.getCompanyTechStack('testcompany.com');

      expect(result).toEqual({
        companyId: 'company-123',
        companyName: 'Test Company',
        technologies: expect.arrayContaining([
          expect.objectContaining({
            name: 'Workday',
            integrationOpportunity: expect.objectContaining({
              priority: 'high',
              stackoneRelevance: 0.95,
            }),
          }),
        ]),
        categories: expect.any(Array),
        lastUpdated: expect.any(Date),
      });

      expect(mockZoomInfo.getCompanyProfile).toHaveBeenCalledWith('testcompany.com');
      expect(mockZoomInfo.getTechStack).toHaveBeenCalledWith('testcompany.com');
    });

    it('should fallback to next provider if first fails', async () => {
      mockZoomInfo.getCompanyProfile.mockRejectedValue(new Error('ZoomInfo error'));
      mockCognism.getCompanyProfile.mockResolvedValue(mockCompanyProfile);
      mockCognism.getTechStack.mockResolvedValue(mockTechnologies);

      const result = await service.getCompanyTechStack('testcompany.com');

      expect(result.companyName).toBe('Test Company');
      expect(mockZoomInfo.getCompanyProfile).toHaveBeenCalled();
      expect(mockCognism.getCompanyProfile).toHaveBeenCalled();
    });

    it('should throw error if all providers fail', async () => {
      mockZoomInfo.getCompanyProfile.mockRejectedValue(new Error('ZoomInfo error'));
      mockCognism.getCompanyProfile.mockRejectedValue(new Error('Cognism error'));
      mockApollo.getCompanyProfile.mockRejectedValue(new Error('Apollo error'));

      await expect(service.getCompanyTechStack('testcompany.com')).rejects.toThrow();
    });

    it('should use cache for repeated requests', async () => {
      mockZoomInfo.getCompanyProfile.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getTechStack.mockResolvedValue(mockTechnologies);

      // First call
      await service.getCompanyTechStack('testcompany.com');
      
      // Second call should use cache
      await service.getCompanyTechStack('testcompany.com');

      expect(mockZoomInfo.getCompanyProfile).toHaveBeenCalledTimes(1);
    });
  });

  describe('getCompetitiveAnalysis', () => {
    it('should analyze competitive landscape and provide insights', async () => {
      mockZoomInfo.getCompanyProfile.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getCompanyProfileById.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getTechStack.mockResolvedValue(mockTechnologies);

      const result = await service.getCompetitiveAnalysis('company-123');

      expect(result).toEqual({
        companyId: 'company-123',
        currentVendors: expect.arrayContaining([
          expect.objectContaining({
            name: 'Zapier',
            category: 'Low-code Integration',
            vulnerabilities: expect.arrayContaining([
              'Limited enterprise security features',
              'No complex workflow support',
            ]),
          }),
        ]),
        vulnerabilities: expect.any(Array),
        opportunities: expect.any(Array),
        threatLevel: expect.any(String),
        winProbability: expect.any(Number),
        recommendedStrategy: expect.any(String),
      });
    });

    it('should identify Workday as high-priority StackOne opportunity', async () => {
      mockZoomInfo.getCompanyProfile.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getCompanyProfileById.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getTechStack.mockResolvedValue([
        {
          name: 'Workday HCM',
          category: 'HRIS',
          vendor: 'Workday',
          confidence: 0.95,
          usage: 'active',
        },
      ]);

      const result = await service.getCompetitiveAnalysis('company-123');

      const workdayTech = result.currentVendors.find(v => v.name.includes('Workday'));
      expect(result.opportunities).toContainEqual(
        expect.objectContaining({
          type: 'modernization',
          stackoneAdvantage: expect.stringContaining('StackOne'),
        })
      );
    });

    it('should calculate win probability based on vulnerabilities and opportunities', async () => {
      mockZoomInfo.getCompanyProfile.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getCompanyProfileById.mockResolvedValue(mockCompanyProfile);
      mockZoomInfo.getTechStack.mockResolvedValue(mockTechnologies);

      const result = await service.getCompetitiveAnalysis('company-123');

      expect(result.winProbability).toBeGreaterThan(0);
      expect(result.winProbability).toBeLessThanOrEqual(1);
    });
  });

  describe('getContactIntelligence', () => {
    it('should get contact profile with decision-maker analysis', async () => {
      const mockContact: ContactProfile = {
        id: 'contact-123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@testcompany.com',
        title: 'VP of Engineering',
        department: 'Engineering',
        seniority: 'executive',
        decisionMaker: false,
        influencer: false,
        companyId: 'company-123',
      };

      mockZoomInfo.getContactProfile.mockResolvedValue(mockContact);

      const result = await service.getContactIntelligence('contact-123');

      expect(result).toEqual(
        expect.objectContaining({
          id: 'contact-123',
          title: 'VP of Engineering',
          decisionMaker: true, // Should be enhanced by service
          influencer: true,
        })
      );
    });

    it('should identify C-level executives as decision makers', async () => {
      const mockContact: ContactProfile = {
        id: 'contact-123',
        firstName: 'Jane',
        lastName: 'Smith',
        title: 'CTO',
        department: 'Engineering',
        seniority: 'c-level',
        decisionMaker: false,
        influencer: false,
        companyId: 'company-123',
      };

      mockZoomInfo.getContactProfile.mockResolvedValue(mockContact);

      const result = await service.getContactIntelligence('contact-123');

      expect(result.decisionMaker).toBe(true);
      expect(result.seniority).toBe('c-level');
    });
  });

  describe('getTriggerEvents', () => {
    it('should get and enhance trigger events with StackOne relevance', async () => {
      const mockTriggers: BusinessTrigger[] = [
        {
          id: 'trigger-1',
          companyId: 'company-123',
          type: 'integration_project',
          title: 'Company announces Workday integration project',
          description: 'Looking to integrate Workday with multiple systems',
          date: new Date(),
          source: 'ZoomInfo',
          priority: 'medium',
          relevanceScore: 0.5,
          suggestedActions: [],
        },
      ];

      mockZoomInfo.getTriggerEvents.mockResolvedValue(mockTriggers);

      const result = await service.getTriggerEvents('company-123');

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(
        expect.objectContaining({
          type: 'integration_project',
          priority: 'medium',
          relevanceScore: expect.any(Number),
          suggestedActions: expect.arrayContaining([
            expect.stringContaining('integration'),
          ]),
        })
      );
    });

    it('should filter triggers by relevance threshold', async () => {
      const mockTriggers: BusinessTrigger[] = [
        {
          id: 'trigger-1',
          companyId: 'company-123',
          type: 'integration_project',
          title: 'Workday integration',
          description: 'Workday API integration project',
          date: new Date(),
          source: 'ZoomInfo',
          priority: 'high',
          relevanceScore: 0.9,
          suggestedActions: [],
        },
        {
          id: 'trigger-2',
          companyId: 'company-123',
          type: 'funding_round',
          title: 'General funding news',
          description: 'Company raises funding',
          date: new Date(),
          source: 'ZoomInfo',
          priority: 'low',
          relevanceScore: 0.2,
          suggestedActions: [],
        },
      ];

      mockZoomInfo.getTriggerEvents.mockResolvedValue(mockTriggers);

      const result = await service.getTriggerEvents('company-123', {
        relevanceThreshold: 0.5,
      });

      expect(result).toHaveLength(1);
      expect(result[0].title).toContain('Workday');
    });

    it('should sort triggers by priority and relevance', async () => {
      const mockTriggers: BusinessTrigger[] = [
        {
          id: 'trigger-1',
          companyId: 'company-123',
          type: 'funding_round',
          title: 'Low priority trigger',
          description: 'General news',
          date: new Date(),
          source: 'ZoomInfo',
          priority: 'low',
          relevanceScore: 0.3,
          suggestedActions: [],
        },
        {
          id: 'trigger-2',
          companyId: 'company-123',
          type: 'integration_project',
          title: 'High priority trigger',
          description: 'Integration project',
          date: new Date(),
          source: 'ZoomInfo',
          priority: 'high',
          relevanceScore: 0.8,
          suggestedActions: [],
        },
      ];

      mockZoomInfo.getTriggerEvents.mockResolvedValue(mockTriggers);

      const result = await service.getTriggerEvents('company-123');

      expect(result[0].priority).toBe('high');
      expect(result[1].priority).toBe('low');
    });
  });

  describe('StackOne relevance scoring', () => {
    it('should score Workday technologies as highest relevance', () => {
      const workdayTech: Technology = {
        name: 'Workday HCM',
        category: 'HRIS',
        vendor: 'Workday',
        confidence: 0.9,
        usage: 'active',
      };

      const service = new SalesIntelligenceService();
      const enhanced = (service as any).enhanceTechnologiesWithStackOneRelevance([workdayTech]);

      expect(enhanced[0].integrationOpportunity?.stackoneRelevance).toBe(0.95);
      expect(enhanced[0].integrationOpportunity?.priority).toBe('high');
    });

    it('should score document management systems as high relevance', () => {
      const sharepointTech: Technology = {
        name: 'SharePoint',
        category: 'document-management',
        vendor: 'Microsoft',
        confidence: 0.8,
        usage: 'active',
      };

      const service = new SalesIntelligenceService();
      const enhanced = (service as any).enhanceTechnologiesWithStackOneRelevance([sharepointTech]);

      expect(enhanced[0].integrationOpportunity?.stackoneRelevance).toBe(0.8);
      expect(enhanced[0].integrationOpportunity?.priority).toBe('high');
    });

    it('should score non-relevant technologies as low relevance', () => {
      const nonRelevantTech: Technology = {
        name: 'Adobe Photoshop',
        category: 'design',
        vendor: 'Adobe',
        confidence: 0.7,
        usage: 'active',
      };

      const service = new SalesIntelligenceService();
      const enhanced = (service as any).enhanceTechnologiesWithStackOneRelevance([nonRelevantTech]);

      expect(enhanced[0].integrationOpportunity?.stackoneRelevance).toBe(0.1);
      expect(enhanced[0].integrationOpportunity?.priority).toBe('low');
    });
  });

  describe('competitive analysis', () => {
    it('should identify Zapier vulnerabilities correctly', () => {
      const zapierTech: Technology = {
        name: 'Zapier',
        category: 'integration',
        vendor: 'Zapier',
        confidence: 0.8,
        usage: 'active',
      };

      const service = new SalesIntelligenceService();
      const competitors = (service as any).identifyCompetitors([zapierTech]);

      expect(competitors).toContainEqual(
        expect.objectContaining({
          name: 'Zapier',
          vulnerabilities: expect.arrayContaining([
            'Limited enterprise security features',
            'No complex workflow support',
          ]),
        })
      );
    });

    it('should generate appropriate exploitation strategies', () => {
      const service = new SalesIntelligenceService();
      const strategy = (service as any).getExploitationStrategy(
        'Limited enterprise security features',
        'Zapier'
      );

      expect(strategy).toContain('StackOne');
      expect(strategy).toContain('security');
    });
  });
});