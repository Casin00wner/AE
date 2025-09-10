import { config } from '../config';
import {
  CompanyProfile,
  TechStackProfile,
  ContactProfile,
  BusinessTrigger,
  CompetitiveInsights,
  SalesIntelligenceConfig,
  SalesIntelligenceError,
  CompanySearchFilters,
  ContactSearchFilters,
  TriggerFilters,
  Technology,
  TechCategory,
  CompetitorInfo,
  CompetitiveVulnerability,
  CompetitiveOpportunity,
} from './types';
import { ZoomInfoProvider } from './providers/zoominfo';
import { CognismProvider } from './providers/cognism';
import { ApolloProvider } from './providers/apollo';

export class SalesIntelligenceService {
  private config: SalesIntelligenceConfig;
  private zoominfo?: ZoomInfoProvider;
  private cognism?: CognismProvider;
  private apollo?: ApolloProvider;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();

  constructor(customConfig?: Partial<SalesIntelligenceConfig>) {
    this.config = {
      zoominfo: config.salesIntelligence.zoominfo.apiKey ? {
        apiKey: config.salesIntelligence.zoominfo.apiKey,
      } : undefined,
      cognism: config.salesIntelligence.cognism.apiKey ? {
        apiKey: config.salesIntelligence.cognism.apiKey,
      } : undefined,
      apollo: config.salesIntelligence.apollo.apiKey ? {
        apiKey: config.salesIntelligence.apollo.apiKey,
      } : undefined,
      enabledProviders: this.getEnabledProviders(),
      cacheTimeout: 60, // 1 hour default
      rateLimits: {
        zoominfo: 100,
        cognism: 50,
        apollo: 200,
      },
      ...customConfig,
    };

    this.initializeProviders();
  }

  private getEnabledProviders(): ('zoominfo' | 'cognism' | 'apollo')[] {
    const providers: ('zoominfo' | 'cognism' | 'apollo')[] = [];
    
    if (config.salesIntelligence.zoominfo.apiKey) providers.push('zoominfo');
    if (config.salesIntelligence.cognism.apiKey) providers.push('cognism');
    if (config.salesIntelligence.apollo.apiKey) providers.push('apollo');
    
    return providers;
  }

  private initializeProviders(): void {
    if (this.config.zoominfo) {
      this.zoominfo = new ZoomInfoProvider(this.config.zoominfo);
    }
    if (this.config.cognism) {
      this.cognism = new CognismProvider(this.config.cognism);
    }
    if (this.config.apollo) {
      this.apollo = new ApolloProvider(this.config.apollo);
    }
  }

  private getCacheKey(method: string, params: any): string {
    return `${method}:${JSON.stringify(params)}`;
  }

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isExpired = Date.now() - cached.timestamp > this.config.cacheTimeout * 60 * 1000;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data as T;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Get comprehensive company profile and tech stack analysis
   */
  async getCompanyTechStack(companyDomain: string): Promise<TechStackProfile> {
    const cacheKey = this.getCacheKey('getCompanyTechStack', { companyDomain });
    const cached = this.getFromCache<TechStackProfile>(cacheKey);
    if (cached) return cached;

    const errors: SalesIntelligenceError[] = [];
    let companyProfile: CompanyProfile | null = null;
    let technologies: Technology[] = [];

    // Try each provider in order of preference
    for (const providerName of this.config.enabledProviders) {
      try {
        const provider = this.getProvider(providerName);
        if (!provider) continue;

        const profile = await provider.getCompanyProfile(companyDomain);
        if (profile) {
          companyProfile = profile;
          const techData = await provider.getTechStack(companyDomain);
          if (techData) {
            technologies = [...technologies, ...techData];
          }
          break; // Use first successful provider
        }
      } catch (error) {
        errors.push({
          provider: providerName,
          error: error instanceof Error ? error.message : 'Unknown error',
          retryable: true,
        });
      }
    }

    if (!companyProfile) {
      throw new Error(`Failed to get company profile for ${companyDomain}. Errors: ${errors.map(e => e.error).join(', ')}`);
    }

    // Enhance technologies with StackOne relevance scoring
    const enhancedTechnologies = this.enhanceTechnologiesWithStackOneRelevance(technologies);
    
    // Categorize technologies
    const categories = this.categorizeTechnologies(enhancedTechnologies);

    const result: TechStackProfile = {
      companyId: companyProfile.id,
      companyName: companyProfile.name,
      technologies: enhancedTechnologies,
      categories,
      lastUpdated: new Date(),
    };

    this.setCache(cacheKey, result);
    return result;
  }

  /**
   * Get company profile with business intelligence
   */
  async getCompanyProfile(companyId: string): Promise<CompanyProfile> {
    const cacheKey = this.getCacheKey('getCompanyProfile', { companyId });
    const cached = this.getFromCache<CompanyProfile>(cacheKey);
    if (cached) return cached;

    for (const providerName of this.config.enabledProviders) {
      try {
        const provider = this.getProvider(providerName);
        if (!provider) continue;

        const profile = await provider.getCompanyProfileById(companyId);
        if (profile) {
          this.setCache(cacheKey, profile);
          return profile;
        }
      } catch (error) {
        console.error(`Error getting company profile from ${providerName}:`, error);
      }
    }

    throw new Error(`Company profile not found for ID: ${companyId}`);
  }

  /**
   * Get competitive analysis for a company
   */
  async getCompetitiveAnalysis(companyId: string, ourSolution: string = 'StackOne'): Promise<CompetitiveInsights> {
    const cacheKey = this.getCacheKey('getCompetitiveAnalysis', { companyId, ourSolution });
    const cached = this.getFromCache<CompetitiveInsights>(cacheKey);
    if (cached) return cached;

    // Get tech stack to identify current vendors
    const companyProfile = await this.getCompanyProfile(companyId);
    const techStack = await this.getCompanyTechStack(companyProfile.domain);

    // Identify current integration and API vendors
    const currentVendors = this.identifyCompetitors(techStack.technologies);
    
    // Analyze vulnerabilities and opportunities
    const vulnerabilities = this.analyzeCompetitiveVulnerabilities(currentVendors, techStack.technologies);
    const opportunities = this.identifyCompetitiveOpportunities(currentVendors, techStack.technologies);
    
    // Calculate threat level and win probability
    const threatLevel = this.calculateThreatLevel(currentVendors);
    const winProbability = this.calculateWinProbability(vulnerabilities, opportunities, techStack.technologies);
    
    const result: CompetitiveInsights = {
      companyId,
      currentVendors,
      vulnerabilities,
      opportunities,
      threatLevel,
      winProbability,
      recommendedStrategy: this.generateRecommendedStrategy(vulnerabilities, opportunities, currentVendors),
    };

    this.setCache(cacheKey, result);
    return result;
  }

  /**
   * Get contact intelligence and decision-maker mapping
   */
  async getContactIntelligence(contactId: string): Promise<ContactProfile> {
    const cacheKey = this.getCacheKey('getContactIntelligence', { contactId });
    const cached = this.getFromCache<ContactProfile>(cacheKey);
    if (cached) return cached;

    for (const providerName of this.config.enabledProviders) {
      try {
        const provider = this.getProvider(providerName);
        if (!provider) continue;

        const contact = await provider.getContactProfile(contactId);
        if (contact) {
          // Enhance with decision-maker analysis
          const enhancedContact = this.enhanceContactWithDecisionMakerAnalysis(contact);
          this.setCache(cacheKey, enhancedContact);
          return enhancedContact;
        }
      } catch (error) {
        console.error(`Error getting contact from ${providerName}:`, error);
      }
    }

    throw new Error(`Contact not found for ID: ${contactId}`);
  }

  /**
   * Monitor and get business trigger events
   */
  async getTriggerEvents(companyId: string, filters?: TriggerFilters): Promise<BusinessTrigger[]> {
    const cacheKey = this.getCacheKey('getTriggerEvents', { companyId, filters });
    const cached = this.getFromCache<BusinessTrigger[]>(cacheKey);
    if (cached) return cached;

    const triggers: BusinessTrigger[] = [];

    for (const providerName of this.config.enabledProviders) {
      try {
        const provider = this.getProvider(providerName);
        if (!provider) continue;

        const providerTriggers = await provider.getTriggerEvents(companyId, filters);
        triggers.push(...providerTriggers);
      } catch (error) {
        console.error(`Error getting triggers from ${providerName}:`, error);
      }
    }

    // Enhance triggers with StackOne relevance scoring
    const enhancedTriggers = this.enhanceTriggersWithRelevance(triggers);
    
    // Sort by relevance and priority
    const sortedTriggers = enhancedTriggers.sort((a, b) => {
      if (a.priority !== b.priority) {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return b.relevanceScore - a.relevanceScore;
    });

    this.setCache(cacheKey, sortedTriggers);
    return sortedTriggers;
  }

  private getProvider(name: string) {
    switch (name) {
      case 'zoominfo': return this.zoominfo;
      case 'cognism': return this.cognism;
      case 'apollo': return this.apollo;
      default: return null;
    }
  }

  private enhanceTechnologiesWithStackOneRelevance(technologies: Technology[]): Technology[] {
    return technologies.map(tech => ({
      ...tech,
      integrationOpportunity: this.calculateStackOneRelevance(tech),
    }));
  }

  private calculateStackOneRelevance(tech: Technology): Technology['integrationOpportunity'] {
    // StackOne relevance scoring based on technology category and type
    const highRelevanceCategories = [
      'hr', 'hris', 'payroll', 'ats', 'crm', 'erp', 'document-management',
      'file-storage', 'productivity', 'collaboration', 'accounting', 'finance'
    ];
    
    const mediumRelevanceCategories = [
      'marketing-automation', 'sales-tools', 'customer-support', 'project-management',
      'business-intelligence', 'analytics', 'communication'
    ];

    const category = tech.category.toLowerCase();
    let priority: 'high' | 'medium' | 'low' = 'low';
    let stackoneRelevance = 0.1;
    let reason = 'Limited integration opportunity';

    if (highRelevanceCategories.some(cat => category.includes(cat))) {
      priority = 'high';
      stackoneRelevance = 0.8;
      reason = 'High-value integration target for StackOne unified API';
    } else if (mediumRelevanceCategories.some(cat => category.includes(cat))) {
      priority = 'medium';
      stackoneRelevance = 0.5;
      reason = 'Moderate integration opportunity';
    }

    // Special handling for specific technologies
    if (tech.name.toLowerCase().includes('workday')) {
      priority = 'high';
      stackoneRelevance = 0.95;
      reason = 'Prime StackOne target - Workday integration complexity is our specialty';
    } else if (tech.name.toLowerCase().includes('salesforce')) {
      priority = 'high';
      stackoneRelevance = 0.85;
      reason = 'Major CRM integration opportunity';
    } else if (tech.name.toLowerCase().includes('sharepoint') || tech.name.toLowerCase().includes('google drive')) {
      priority = 'high';
      stackoneRelevance = 0.8;
      reason = 'Document API integration opportunity';
    }

    return {
      priority,
      reason,
      stackoneRelevance,
    };
  }

  private categorizeTechnologies(technologies: Technology[]): TechCategory[] {
    const categoryMap = new Map<string, Technology[]>();
    
    technologies.forEach(tech => {
      const category = tech.category;
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
      }
      categoryMap.get(category)!.push(tech);
    });

    return Array.from(categoryMap.entries()).map(([name, techs]) => ({
      name,
      technologies: techs.map(t => t.name),
      stackoneOpportunity: techs.some(t => t.integrationOpportunity?.priority === 'high'),
      competitiveThreats: this.identifyCompetitiveThreats(techs),
    }));
  }

  private identifyCompetitiveThreats(technologies: Technology[]): string[] {
    const threats: string[] = [];
    
    technologies.forEach(tech => {
      const name = tech.name.toLowerCase();
      if (name.includes('zapier') || name.includes('integromat') || name.includes('make')) {
        threats.push('Low-code integration platforms');
      } else if (name.includes('mulesoft') || name.includes('boomi') || name.includes('informatica')) {
        threats.push('Enterprise integration platforms');
      } else if (name.includes('workato') || name.includes('tray')) {
        threats.push('Automation platforms');
      }
    });

    return [...new Set(threats)];
  }

  private identifyCompetitors(technologies: Technology[]): CompetitorInfo[] {
    const competitors: CompetitorInfo[] = [];
    
    technologies.forEach(tech => {
      const name = tech.name.toLowerCase();
      let competitor: CompetitorInfo | null = null;

      if (name.includes('zapier')) {
        competitor = {
          name: 'Zapier',
          category: 'Low-code Integration',
          satisfaction: 'medium',
          vulnerabilities: [
            'Limited enterprise security features',
            'No complex workflow support',
            'Rate limiting issues',
            'Limited API customization'
          ],
          strengths: [
            'Easy to use',
            'Large app ecosystem',
            'Quick setup'
          ]
        };
      } else if (name.includes('mulesoft')) {
        competitor = {
          name: 'MuleSoft',
          category: 'Enterprise Integration',
          satisfaction: 'medium',
          vulnerabilities: [
            'High complexity and cost',
            'Requires specialized developers',
            'Slow implementation',
            'Over-engineered for simple use cases'
          ],
          strengths: [
            'Enterprise-grade',
            'Comprehensive features',
            'Salesforce integration'
          ]
        };
      } else if (name.includes('workato')) {
        competitor = {
          name: 'Workato',
          category: 'Automation Platform',
          satisfaction: 'high',
          vulnerabilities: [
            'Limited document processing',
            'Complex pricing model',
            'Steep learning curve for advanced features'
          ],
          strengths: [
            'Strong automation capabilities',
            'Good enterprise features',
            'Active community'
          ]
        };
      }

      if (competitor) {
        competitors.push(competitor);
      }
    });

    return competitors;
  }

  private analyzeCompetitiveVulnerabilities(vendors: CompetitorInfo[], technologies: Technology[]): CompetitiveVulnerability[] {
    const vulnerabilities: CompetitiveVulnerability[] = [];

    vendors.forEach(vendor => {
      vendor.vulnerabilities.forEach(weakness => {
        vulnerabilities.push({
          competitor: vendor.name,
          weakness,
          impact: this.assessVulnerabilityImpact(weakness),
          evidence: this.getVulnerabilityEvidence(weakness, vendor.name),
          exploitationStrategy: this.getExploitationStrategy(weakness, vendor.name),
        });
      });
    });

    return vulnerabilities;
  }

  private assessVulnerabilityImpact(weakness: string): 'high' | 'medium' | 'low' {
    const highImpactKeywords = ['security', 'enterprise', 'cost', 'complexity'];
    const mediumImpactKeywords = ['performance', 'customization', 'support'];
    
    const lowerWeakness = weakness.toLowerCase();
    
    if (highImpactKeywords.some(keyword => lowerWeakness.includes(keyword))) {
      return 'high';
    } else if (mediumImpactKeywords.some(keyword => lowerWeakness.includes(keyword))) {
      return 'medium';
    }
    
    return 'low';
  }

  private getVulnerabilityEvidence(weakness: string, competitor: string): string {
    // This would typically come from market research, customer feedback, etc.
    const evidenceMap: Record<string, string> = {
      'Limited enterprise security features': 'G2 reviews consistently mention lack of SOC2 compliance and advanced security controls',
      'High complexity and cost': 'Average implementation time 6-12 months vs StackOne\'s 2-4 weeks',
      'No complex workflow support': 'Cannot handle multi-step Workday authentication flows',
      'Limited document processing': 'No native support for document extraction and processing APIs',
    };
    
    return evidenceMap[weakness] || `Market feedback indicates ${weakness.toLowerCase()} is a common concern with ${competitor}`;
  }

  private getExploitationStrategy(weakness: string, competitor: string): string {
    const strategyMap: Record<string, string> = {
      'Limited enterprise security features': 'Emphasize StackOne\'s SOC2 compliance, enterprise-grade security, and audit trails',
      'High complexity and cost': 'Demonstrate StackOne\'s rapid deployment and transparent pricing model',
      'No complex workflow support': 'Show live demo of Workday\'s 20-step authentication handled seamlessly',
      'Limited document processing': 'Highlight StackOne\'s unified Documents API and real-time processing capabilities',
    };
    
    return strategyMap[weakness] || `Position StackOne\'s strength in addressing ${weakness.toLowerCase()}`;
  }

  private identifyCompetitiveOpportunities(vendors: CompetitorInfo[], technologies: Technology[]): CompetitiveOpportunity[] {
    const opportunities: CompetitiveOpportunity[] = [];

    // Look for modernization opportunities
    const legacyIntegrations = technologies.filter(tech => 
      tech.name.toLowerCase().includes('soap') || 
      tech.name.toLowerCase().includes('ftp') ||
      tech.usage === 'inactive'
    );

    if (legacyIntegrations.length > 0) {
      opportunities.push({
        type: 'modernization',
        description: 'Replace legacy point-to-point integrations with unified API approach',
        value: 'Reduce integration maintenance costs by 60-80%',
        timeline: '2-4 weeks implementation',
        requirements: ['API access', 'Authentication setup', 'Data mapping'],
        stackoneAdvantage: 'StackOne handles complex authentication and data transformation automatically',
      });
    }

    // Look for consolidation opportunities
    if (vendors.length > 2) {
      opportunities.push({
        type: 'consolidation',
        description: 'Consolidate multiple integration tools into single unified platform',
        value: 'Reduce vendor management overhead and licensing costs',
        timeline: '4-6 weeks migration',
        requirements: ['Current integration audit', 'Migration planning', 'Testing'],
        stackoneAdvantage: 'Single platform for all enterprise integrations with consistent security and monitoring',
      });
    }

    return opportunities;
  }

  private calculateThreatLevel(vendors: CompetitorInfo[]): 'low' | 'medium' | 'high' {
    if (vendors.length === 0) return 'low';
    
    const highSatisfactionVendors = vendors.filter(v => v.satisfaction === 'high').length;
    const totalVendors = vendors.length;
    
    if (highSatisfactionVendors / totalVendors > 0.6) return 'high';
    if (highSatisfactionVendors / totalVendors > 0.3) return 'medium';
    return 'low';
  }

  private calculateWinProbability(
    vulnerabilities: CompetitiveVulnerability[],
    opportunities: CompetitiveOpportunity[],
    technologies: Technology[]
  ): number {
    let score = 0.5; // Base 50% probability

    // Increase probability based on high-impact vulnerabilities
    const highImpactVulns = vulnerabilities.filter(v => v.impact === 'high').length;
    score += highImpactVulns * 0.1;

    // Increase probability based on StackOne-relevant technologies
    const stackoneRelevantTechs = technologies.filter(t => 
      t.integrationOpportunity?.stackoneRelevance && t.integrationOpportunity.stackoneRelevance > 0.7
    ).length;
    score += stackoneRelevantTechs * 0.05;

    // Increase probability based on opportunities
    score += opportunities.length * 0.08;

    return Math.min(0.95, Math.max(0.05, score));
  }

  private generateRecommendedStrategy(
    vulnerabilities: CompetitiveVulnerability[],
    opportunities: CompetitiveOpportunity[],
    vendors: CompetitorInfo[]
  ): string {
    const strategies: string[] = [];

    if (vulnerabilities.length > 0) {
      const topVuln = vulnerabilities[0];
      strategies.push(`Lead with ${topVuln.exploitationStrategy}`);
    }

    if (opportunities.some(o => o.type === 'modernization')) {
      strategies.push('Position StackOne as the modern alternative to legacy integration approaches');
    }

    if (vendors.some(v => v.name === 'Zapier')) {
      strategies.push('Emphasize enterprise security and complex workflow capabilities that Zapier lacks');
    }

    if (vendors.some(v => v.name === 'MuleSoft')) {
      strategies.push('Highlight rapid deployment and ease of use vs MuleSoft complexity');
    }

    return strategies.join('. ') || 'Focus on StackOne\'s unified API approach and rapid implementation';
  }

  private enhanceContactWithDecisionMakerAnalysis(contact: ContactProfile): ContactProfile {
    // Analyze title and department to determine decision-making power
    const title = contact.title.toLowerCase();
    const department = contact.department.toLowerCase();

    let decisionMaker = false;
    let influencer = false;

    // Decision maker patterns
    if (title.includes('cto') || title.includes('cio') || title.includes('vp') || 
        title.includes('director') || title.includes('head of')) {
      decisionMaker = true;
    }

    // Influencer patterns
    if (title.includes('architect') || title.includes('lead') || title.includes('senior') ||
        title.includes('manager') || title.includes('engineer')) {
      influencer = true;
    }

    // Department-specific analysis
    if (department.includes('it') || department.includes('engineering') || 
        department.includes('technology')) {
      if (title.includes('senior') || title.includes('principal')) {
        influencer = true;
      }
    }

    return {
      ...contact,
      decisionMaker,
      influencer,
    };
  }

  private enhanceTriggersWithRelevance(triggers: BusinessTrigger[]): BusinessTrigger[] {
    return triggers.map(trigger => ({
      ...trigger,
      relevanceScore: this.calculateTriggerRelevance(trigger),
      suggestedActions: this.generateTriggerActions(trigger),
    }));
  }

  private calculateTriggerRelevance(trigger: BusinessTrigger): number {
    let score = 0.3; // Base relevance

    // High relevance trigger types for StackOne
    const highRelevanceTypes = [
      'technology_adoption',
      'integration_project', 
      'digital_transformation',
      'system_migration',
      'api_modernization'
    ];

    if (highRelevanceTypes.includes(trigger.type)) {
      score += 0.4;
    }

    // Keywords that increase relevance
    const relevantKeywords = [
      'workday', 'integration', 'api', 'automation', 'workflow',
      'data sync', 'hr system', 'crm', 'document management'
    ];

    const description = trigger.description.toLowerCase();
    const keywordMatches = relevantKeywords.filter(keyword => 
      description.includes(keyword)
    ).length;

    score += keywordMatches * 0.05;

    return Math.min(1.0, score);
  }

  private generateTriggerActions(trigger: BusinessTrigger): string[] {
    const actions: string[] = [];

    switch (trigger.type) {
      case 'technology_adoption':
        actions.push('Research their new technology stack for integration opportunities');
        actions.push('Prepare StackOne integration demo for their new systems');
        break;
      case 'integration_project':
        actions.push('Reach out immediately - they have active integration needs');
        actions.push('Offer StackOne as alternative to custom integration development');
        break;
      case 'digital_transformation':
        actions.push('Position StackOne as enabler for their transformation goals');
        actions.push('Highlight unified API benefits for digital initiatives');
        break;
      case 'system_migration':
        actions.push('Offer StackOne to simplify data migration and ongoing sync');
        actions.push('Emphasize reduced migration risk with unified API approach');
        break;
      case 'funding_round':
        actions.push('Expect increased technology spending and growth initiatives');
        actions.push('Position StackOne for scaling their integration needs');
        break;
      default:
        actions.push('Monitor for integration-related opportunities');
        actions.push('Maintain relationship and provide value-add content');
    }

    return actions;
  }
}

export const salesIntelligenceService = new SalesIntelligenceService();