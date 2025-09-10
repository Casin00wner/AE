import {
  CompanyProfile,
  ContactProfile,
  BusinessTrigger,
  Technology,
  ApolloCompanyResponse,
  ApolloTechnology,
  TriggerFilters,
  ContactActivity,
} from '../types';

export class ApolloProvider {
  private apiKey: string;
  private baseUrl: string;
  private rateLimitDelay: number = 50; // ms between requests - Apollo has higher rate limits

  constructor(config: { apiKey: string; baseUrl?: string }) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.apollo.io';
  }

  private async makeRequest<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/json',
        'X-Api-Key': this.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Apollo API error: ${response.status} ${response.statusText}`);
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));

    return response.json();
  }

  async getCompanyProfile(domain: string): Promise<CompanyProfile | null> {
    try {
      const response = await this.makeRequest<{ organizations: ApolloCompanyResponse[] }>('/v1/organizations/search', {
        q_organization_domains: domain,
        page: 1,
        per_page: 1,
      });

      if (!response.organizations || response.organizations.length === 0) {
        return null;
      }

      const company = response.organizations[0];
      return this.transformCompanyProfile(company);
    } catch (error) {
      console.error('Apollo getCompanyProfile error:', error);
      return null;
    }
  }

  async getCompanyProfileById(companyId: string): Promise<CompanyProfile | null> {
    try {
      const response = await this.makeRequest<ApolloCompanyResponse>(`/v1/organizations/${companyId}`);
      return this.transformCompanyProfile(response);
    } catch (error) {
      console.error('Apollo getCompanyProfileById error:', error);
      return null;
    }
  }

  async getTechStack(domain: string): Promise<Technology[]> {
    try {
      // Apollo includes technologies in the company profile
      const company = await this.getCompanyProfile(domain);
      if (!company) return [];

      const response = await this.makeRequest<{ organization: { technologies: ApolloTechnology[] } }>('/v1/organizations/search', {
        q_organization_domains: domain,
        page: 1,
        per_page: 1,
        include_technologies: true,
      });

      if (!response.organization?.technologies) {
        return [];
      }

      return response.organization.technologies.map(tech => this.transformTechnology(tech));
    } catch (error) {
      console.error('Apollo getTechStack error:', error);
      return [];
    }
  }

  async getContactProfile(contactId: string): Promise<ContactProfile | null> {
    try {
      const response = await this.makeRequest<any>(`/v1/people/${contactId}`);
      return this.transformContactProfile(response);
    } catch (error) {
      console.error('Apollo getContactProfile error:', error);
      return null;
    }
  }

  async getTriggerEvents(companyId: string, filters?: TriggerFilters): Promise<BusinessTrigger[]> {
    try {
      // Apollo doesn't have a dedicated trigger events endpoint, so we'll use news/updates
      const params: Record<string, any> = {
        organization_id: companyId,
      };

      if (filters?.dateRange) {
        params.start_date = filters.dateRange.start.toISOString().split('T')[0];
        params.end_date = filters.dateRange.end.toISOString().split('T')[0];
      }

      const response = await this.makeRequest<{ updates: any[] }>('/v1/organizations/updates', params);

      if (!response.updates) {
        return [];
      }

      return response.updates
        .map(item => this.transformTriggerEvent(item, companyId))
        .filter(trigger => this.matchesTriggerFilters(trigger, filters));
    } catch (error) {
      console.error('Apollo getTriggerEvents error:', error);
      return [];
    }
  }

  private transformCompanyProfile(company: ApolloCompanyResponse): CompanyProfile {
    return {
      id: company.id,
      name: company.name,
      domain: company.domain,
      industry: company.industry,
      size: this.formatEmployeeCount(company.estimated_num_employees),
      revenue: company.annual_revenue ? `$${company.annual_revenue.toLocaleString()}` : undefined,
      location: {
        city: company.city,
        state: company.state,
        country: company.country,
      },
      description: `${company.industry} company with approximately ${company.estimated_num_employees} employees`,
      website: company.domain,
    };
  }

  private formatEmployeeCount(count: number): string {
    if (count < 10) return '1-10';
    if (count < 50) return '11-50';
    if (count < 200) return '51-200';
    if (count < 500) return '201-500';
    if (count < 1000) return '501-1000';
    if (count < 5000) return '1001-5000';
    return '5000+';
  }

  private transformTechnology(tech: ApolloTechnology): Technology {
    return {
      name: tech.name,
      category: tech.category,
      vendor: tech.name, // Apollo doesn't separate vendor
      confidence: 0.8, // Apollo doesn't provide confidence scores, use default
      usage: 'active', // Apollo typically shows active technologies
    };
  }

  private transformContactProfile(contact: any): ContactProfile {
    return {
      id: contact.id,
      firstName: contact.first_name,
      lastName: contact.last_name,
      email: contact.email,
      phone: contact.phone,
      title: contact.title,
      department: contact.department || this.inferDepartment(contact.title),
      seniority: this.determineSeniority(contact.title),
      decisionMaker: false, // Will be enhanced by service
      influencer: false, // Will be enhanced by service
      companyId: contact.organization_id,
      socialProfiles: {
        linkedin: contact.linkedin_url,
        twitter: contact.twitter_url,
      },
      recentActivity: this.transformContactActivity(contact.recent_activity || []),
    };
  }

  private inferDepartment(title: string): string {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('engineer') || lowerTitle.includes('developer') || 
        lowerTitle.includes('technical') || lowerTitle.includes('architect')) {
      return 'Engineering';
    } else if (lowerTitle.includes('sales') || lowerTitle.includes('account') || 
               lowerTitle.includes('business development')) {
      return 'Sales';
    } else if (lowerTitle.includes('marketing') || lowerTitle.includes('growth')) {
      return 'Marketing';
    } else if (lowerTitle.includes('hr') || lowerTitle.includes('people') || 
               lowerTitle.includes('talent')) {
      return 'Human Resources';
    } else if (lowerTitle.includes('finance') || lowerTitle.includes('accounting')) {
      return 'Finance';
    } else if (lowerTitle.includes('operations') || lowerTitle.includes('ops')) {
      return 'Operations';
    } else if (lowerTitle.includes('product') || lowerTitle.includes('pm')) {
      return 'Product';
    }
    
    return 'Unknown';
  }

  private determineSeniority(title: string): ContactProfile['seniority'] {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('ceo') || lowerTitle.includes('cto') || lowerTitle.includes('cio') || 
        lowerTitle.includes('president') || lowerTitle.includes('founder') || lowerTitle.includes('chief')) {
      return 'c-level';
    } else if (lowerTitle.includes('vp') || lowerTitle.includes('vice president') || 
               lowerTitle.includes('director') || lowerTitle.includes('head of')) {
      return 'executive';
    } else if (lowerTitle.includes('senior') || lowerTitle.includes('lead') || 
               lowerTitle.includes('principal') || lowerTitle.includes('manager')) {
      return 'senior';
    } else if (lowerTitle.includes('junior') || lowerTitle.includes('associate') || 
               lowerTitle.includes('coordinator') || lowerTitle.includes('assistant') ||
               lowerTitle.includes('intern')) {
      return 'entry';
    }
    
    return 'mid';
  }

  private transformContactActivity(activities: any[]): ContactActivity[] {
    return activities.map(activity => ({
      type: this.mapActivityType(activity.type),
      description: activity.description,
      date: new Date(activity.date),
      source: 'Apollo',
      relevanceScore: this.calculateActivityRelevance(activity),
    }));
  }

  private mapActivityType(type: string): ContactActivity['type'] {
    const typeMap: Record<string, ContactActivity['type']> = {
      'job_change': 'job_change',
      'promotion': 'promotion',
      'post': 'post',
      'article': 'article',
      'event': 'event',
    };
    
    return typeMap[type] || 'post';
  }

  private calculateActivityRelevance(activity: any): number {
    let score = 0.3;
    
    const description = activity.description?.toLowerCase() || '';
    const relevantKeywords = [
      'integration', 'api', 'automation', 'workflow', 'data',
      'workday', 'salesforce', 'crm', 'hr', 'system', 'saas', 'b2b'
    ];
    
    const keywordMatches = relevantKeywords.filter(keyword => 
      description.includes(keyword)
    ).length;
    
    score += keywordMatches * 0.1;
    
    // Apollo specializes in B2B sales intelligence, so sales-related activities are more relevant
    if (description.includes('sales') || description.includes('b2b') || description.includes('saas')) {
      score += 0.15;
    }
    
    return Math.min(1.0, score);
  }

  private transformTriggerEvent(item: any, companyId: string): BusinessTrigger {
    return {
      id: item.id || `apollo-${Date.now()}-${Math.random()}`,
      companyId,
      type: this.mapTriggerType(item.type || item.category),
      title: item.title || item.update_type,
      description: item.description || item.content,
      date: new Date(item.date || item.created_at),
      source: 'Apollo',
      priority: this.calculateTriggerPriority(item),
      relevanceScore: 0.5, // Will be enhanced by service
      suggestedActions: [], // Will be enhanced by service
    };
  }

  private mapTriggerType(updateType: string): BusinessTrigger['type'] {
    const typeLower = updateType?.toLowerCase() || '';
    
    if (typeLower.includes('funding') || typeLower.includes('investment') || typeLower.includes('raised')) {
      return 'funding_round';
    } else if (typeLower.includes('acquisition') || typeLower.includes('acquired') || typeLower.includes('merger')) {
      return 'acquisition';
    } else if (typeLower.includes('hire') || typeLower.includes('joined') || typeLower.includes('leadership')) {
      return 'leadership_change';
    } else if (typeLower.includes('expansion') || typeLower.includes('office') || typeLower.includes('growth')) {
      return 'expansion';
    } else if (typeLower.includes('technology') || typeLower.includes('digital') || typeLower.includes('system')) {
      return 'technology_adoption';
    } else if (typeLower.includes('integration') || typeLower.includes('api')) {
      return 'integration_project';
    }
    
    return 'digital_transformation';
  }

  private calculateTriggerPriority(item: any): 'high' | 'medium' | 'low' {
    const description = item.description?.toLowerCase() || '';
    const title = item.title?.toLowerCase() || item.update_type?.toLowerCase() || '';
    const content = `${title} ${description}`;
    
    const highPriorityKeywords = [
      'integration', 'api', 'workday', 'system migration', 'digital transformation',
      'funding', 'series', 'raised', 'million'
    ];
    
    const mediumPriorityKeywords = [
      'technology', 'automation', 'software', 'platform', 'data', 'hire', 'expansion'
    ];
    
    if (highPriorityKeywords.some(keyword => content.includes(keyword))) {
      return 'high';
    } else if (mediumPriorityKeywords.some(keyword => content.includes(keyword))) {
      return 'medium';
    }
    
    return 'low';
  }

  private matchesTriggerFilters(trigger: BusinessTrigger, filters?: TriggerFilters): boolean {
    if (!filters) return true;
    
    if (filters.types && !filters.types.includes(trigger.type)) {
      return false;
    }
    
    if (filters.priority && !filters.priority.includes(trigger.priority)) {
      return false;
    }
    
    if (filters.relevanceThreshold && trigger.relevanceScore < filters.relevanceThreshold) {
      return false;
    }
    
    if (filters.dateRange) {
      const triggerDate = trigger.date;
      if (triggerDate < filters.dateRange.start || triggerDate > filters.dateRange.end) {
        return false;
      }
    }
    
    return true;
  }
}