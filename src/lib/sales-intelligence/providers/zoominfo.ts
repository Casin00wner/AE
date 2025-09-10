import {
  CompanyProfile,
  ContactProfile,
  BusinessTrigger,
  Technology,
  ZoomInfoCompanyResponse,
  ZoomInfoTechnology,
  TriggerFilters,
  ContactActivity,
} from '../types';

export class ZoomInfoProvider {
  private apiKey: string;
  private baseUrl: string;
  private rateLimitDelay: number = 100; // ms between requests

  constructor(config: { apiKey: string; baseUrl?: string }) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.zoominfo.com';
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
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`ZoomInfo API error: ${response.status} ${response.statusText}`);
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));

    return response.json();
  }

  async getCompanyProfile(domain: string): Promise<CompanyProfile | null> {
    try {
      const response = await this.makeRequest<{ data: ZoomInfoCompanyResponse[] }>('/search/company', {
        website: domain,
        limit: 1,
      });

      if (!response.data || response.data.length === 0) {
        return null;
      }

      const company = response.data[0];
      return this.transformCompanyProfile(company);
    } catch (error) {
      console.error('ZoomInfo getCompanyProfile error:', error);
      return null;
    }
  }

  async getCompanyProfileById(companyId: string): Promise<CompanyProfile | null> {
    try {
      const response = await this.makeRequest<ZoomInfoCompanyResponse>(`/company/${companyId}`);
      return this.transformCompanyProfile(response);
    } catch (error) {
      console.error('ZoomInfo getCompanyProfileById error:', error);
      return null;
    }
  }

  async getTechStack(domain: string): Promise<Technology[]> {
    try {
      const response = await this.makeRequest<{ data: ZoomInfoTechnology[] }>('/company/technologies', {
        website: domain,
      });

      if (!response.data) {
        return [];
      }

      return response.data.map(tech => this.transformTechnology(tech));
    } catch (error) {
      console.error('ZoomInfo getTechStack error:', error);
      return [];
    }
  }

  async getContactProfile(contactId: string): Promise<ContactProfile | null> {
    try {
      const response = await this.makeRequest<any>(`/contact/${contactId}`);
      return this.transformContactProfile(response);
    } catch (error) {
      console.error('ZoomInfo getContactProfile error:', error);
      return null;
    }
  }

  async getTriggerEvents(companyId: string, filters?: TriggerFilters): Promise<BusinessTrigger[]> {
    try {
      const params: Record<string, any> = {
        companyId,
      };

      if (filters?.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }

      const response = await this.makeRequest<{ data: any[] }>('/company/news', params);

      if (!response.data) {
        return [];
      }

      return response.data
        .map(item => this.transformTriggerEvent(item, companyId))
        .filter(trigger => this.matchesTriggerFilters(trigger, filters));
    } catch (error) {
      console.error('ZoomInfo getTriggerEvents error:', error);
      return [];
    }
  }

  private transformCompanyProfile(company: ZoomInfoCompanyResponse): CompanyProfile {
    return {
      id: company.id,
      name: company.companyName,
      domain: company.website,
      industry: company.industry,
      size: company.employees,
      revenue: company.revenue,
      location: {
        city: company.city,
        state: company.state,
        country: company.country,
      },
      description: `${company.industry} company based in ${company.city}, ${company.state}`,
      website: company.website,
    };
  }

  private transformTechnology(tech: ZoomInfoTechnology): Technology {
    return {
      name: tech.name,
      category: tech.category,
      vendor: tech.vendor,
      confidence: tech.confidence,
      firstSeen: tech.installDate ? new Date(tech.installDate) : undefined,
      usage: 'active', // ZoomInfo typically shows active technologies
    };
  }

  private transformContactProfile(contact: any): ContactProfile {
    return {
      id: contact.id,
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone,
      title: contact.title,
      department: contact.department || 'Unknown',
      seniority: this.determineSeniority(contact.title),
      decisionMaker: false, // Will be enhanced by service
      influencer: false, // Will be enhanced by service
      companyId: contact.companyId,
      socialProfiles: {
        linkedin: contact.linkedinUrl,
      },
      recentActivity: this.transformContactActivity(contact.recentActivity || []),
    };
  }

  private determineSeniority(title: string): ContactProfile['seniority'] {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('ceo') || lowerTitle.includes('cto') || lowerTitle.includes('cio') || 
        lowerTitle.includes('president') || lowerTitle.includes('founder')) {
      return 'c-level';
    } else if (lowerTitle.includes('vp') || lowerTitle.includes('vice president') || 
               lowerTitle.includes('director') || lowerTitle.includes('head of')) {
      return 'executive';
    } else if (lowerTitle.includes('senior') || lowerTitle.includes('lead') || 
               lowerTitle.includes('principal') || lowerTitle.includes('manager')) {
      return 'senior';
    } else if (lowerTitle.includes('junior') || lowerTitle.includes('associate') || 
               lowerTitle.includes('coordinator') || lowerTitle.includes('assistant')) {
      return 'entry';
    }
    
    return 'mid';
  }

  private transformContactActivity(activities: any[]): ContactActivity[] {
    return activities.map(activity => ({
      type: this.mapActivityType(activity.type),
      description: activity.description,
      date: new Date(activity.date),
      source: 'ZoomInfo',
      relevanceScore: this.calculateActivityRelevance(activity),
    }));
  }

  private mapActivityType(type: string): ContactActivity['type'] {
    const typeMap: Record<string, ContactActivity['type']> = {
      'job_change': 'job_change',
      'promotion': 'promotion',
      'social_post': 'post',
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
      'workday', 'salesforce', 'crm', 'hr', 'system'
    ];
    
    const keywordMatches = relevantKeywords.filter(keyword => 
      description.includes(keyword)
    ).length;
    
    score += keywordMatches * 0.1;
    
    return Math.min(1.0, score);
  }

  private transformTriggerEvent(item: any, companyId: string): BusinessTrigger {
    return {
      id: item.id || `zoominfo-${Date.now()}-${Math.random()}`,
      companyId,
      type: this.mapTriggerType(item.category || item.type),
      title: item.title || item.headline,
      description: item.description || item.summary,
      date: new Date(item.date || item.publishedDate),
      source: 'ZoomInfo',
      priority: this.calculateTriggerPriority(item),
      relevanceScore: 0.5, // Will be enhanced by service
      suggestedActions: [], // Will be enhanced by service
    };
  }

  private mapTriggerType(category: string): BusinessTrigger['type'] {
    const categoryLower = category?.toLowerCase() || '';
    
    if (categoryLower.includes('funding') || categoryLower.includes('investment')) {
      return 'funding_round';
    } else if (categoryLower.includes('acquisition') || categoryLower.includes('merger')) {
      return 'acquisition';
    } else if (categoryLower.includes('leadership') || categoryLower.includes('executive')) {
      return 'leadership_change';
    } else if (categoryLower.includes('expansion') || categoryLower.includes('growth')) {
      return 'expansion';
    } else if (categoryLower.includes('technology') || categoryLower.includes('digital')) {
      return 'technology_adoption';
    }
    
    return 'digital_transformation';
  }

  private calculateTriggerPriority(item: any): 'high' | 'medium' | 'low' {
    const description = item.description?.toLowerCase() || '';
    const title = item.title?.toLowerCase() || '';
    const content = `${title} ${description}`;
    
    const highPriorityKeywords = [
      'integration', 'api', 'workday', 'system migration', 'digital transformation'
    ];
    
    const mediumPriorityKeywords = [
      'technology', 'automation', 'software', 'platform', 'data'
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