import {
  CompanyProfile,
  ContactProfile,
  BusinessTrigger,
  Technology,
  CognismCompanyResponse,
  CognismTechnology,
  TriggerFilters,
  ContactActivity,
} from '../types';

export class CognismProvider {
  private apiKey: string;
  private baseUrl: string;
  private rateLimitDelay: number = 150; // ms between requests

  constructor(config: { apiKey: string; baseUrl?: string }) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.cognism.com';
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
      throw new Error(`Cognism API error: ${response.status} ${response.statusText}`);
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));

    return response.json();
  }

  async getCompanyProfile(domain: string): Promise<CompanyProfile | null> {
    try {
      const response = await this.makeRequest<{ companies: CognismCompanyResponse[] }>('/v1/companies/search', {
        domain: domain,
        limit: 1,
      });

      if (!response.companies || response.companies.length === 0) {
        return null;
      }

      const company = response.companies[0];
      return this.transformCompanyProfile(company);
    } catch (error) {
      console.error('Cognism getCompanyProfile error:', error);
      return null;
    }
  }

  async getCompanyProfileById(companyId: string): Promise<CompanyProfile | null> {
    try {
      const response = await this.makeRequest<CognismCompanyResponse>(`/v1/companies/${companyId}`);
      return this.transformCompanyProfile(response);
    } catch (error) {
      console.error('Cognism getCompanyProfileById error:', error);
      return null;
    }
  }

  async getTechStack(domain: string): Promise<Technology[]> {
    try {
      const response = await this.makeRequest<{ technologies: CognismTechnology[] }>('/v1/companies/technologies', {
        domain: domain,
      });

      if (!response.technologies) {
        return [];
      }

      return response.technologies.map(tech => this.transformTechnology(tech));
    } catch (error) {
      console.error('Cognism getTechStack error:', error);
      return [];
    }
  }

  async getContactProfile(contactId: string): Promise<ContactProfile | null> {
    try {
      const response = await this.makeRequest<any>(`/v1/contacts/${contactId}`);
      return this.transformContactProfile(response);
    } catch (error) {
      console.error('Cognism getContactProfile error:', error);
      return null;
    }
  }

  async getTriggerEvents(companyId: string, filters?: TriggerFilters): Promise<BusinessTrigger[]> {
    try {
      const params: Record<string, any> = {
        company_id: companyId,
      };

      if (filters?.dateRange) {
        params.start_date = filters.dateRange.start.toISOString().split('T')[0];
        params.end_date = filters.dateRange.end.toISOString().split('T')[0];
      }

      const response = await this.makeRequest<{ events: any[] }>('/v1/companies/events', params);

      if (!response.events) {
        return [];
      }

      return response.events
        .map(item => this.transformTriggerEvent(item, companyId))
        .filter(trigger => this.matchesTriggerFilters(trigger, filters));
    } catch (error) {
      console.error('Cognism getTriggerEvents error:', error);
      return [];
    }
  }

  private transformCompanyProfile(company: CognismCompanyResponse): CompanyProfile {
    return {
      id: company.company_id,
      name: company.company_name,
      domain: company.domain,
      industry: company.industry,
      size: this.formatEmployeeCount(company.employee_count),
      revenue: company.revenue,
      location: {
        city: company.location.city,
        state: '', // Cognism doesn't always provide state
        country: company.location.country,
      },
      description: `${company.industry} company with ${company.employee_count} employees`,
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

  private transformTechnology(tech: CognismTechnology): Technology {
    const firstSeen = tech.first_seen ? new Date(tech.first_seen) : undefined;
    const lastSeen = tech.last_seen ? new Date(tech.last_seen) : undefined;
    
    // Determine usage based on last seen date
    let usage: Technology['usage'] = 'unknown';
    if (lastSeen) {
      const daysSinceLastSeen = (Date.now() - lastSeen.getTime()) / (1000 * 60 * 60 * 24);
      usage = daysSinceLastSeen < 90 ? 'active' : 'inactive';
    }

    return {
      name: tech.technology_name,
      category: tech.category,
      vendor: tech.technology_name, // Cognism doesn't separate vendor
      confidence: tech.confidence_score,
      firstSeen,
      lastSeen,
      usage,
    };
  }

  private transformContactProfile(contact: any): ContactProfile {
    return {
      id: contact.contact_id,
      firstName: contact.first_name,
      lastName: contact.last_name,
      email: contact.email,
      phone: contact.phone,
      title: contact.job_title,
      department: contact.department || 'Unknown',
      seniority: this.determineSeniority(contact.job_title),
      decisionMaker: false, // Will be enhanced by service
      influencer: false, // Will be enhanced by service
      companyId: contact.company_id,
      socialProfiles: {
        linkedin: contact.linkedin_url,
      },
      recentActivity: this.transformContactActivity(contact.recent_activity || []),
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
      type: this.mapActivityType(activity.activity_type),
      description: activity.description,
      date: new Date(activity.date),
      source: 'Cognism',
      relevanceScore: this.calculateActivityRelevance(activity),
    }));
  }

  private mapActivityType(type: string): ContactActivity['type'] {
    const typeMap: Record<string, ContactActivity['type']> = {
      'job_change': 'job_change',
      'promotion': 'promotion',
      'social_media_post': 'post',
      'article_published': 'article',
      'event_attendance': 'event',
    };
    
    return typeMap[type] || 'post';
  }

  private calculateActivityRelevance(activity: any): number {
    let score = 0.3;
    
    const description = activity.description?.toLowerCase() || '';
    const relevantKeywords = [
      'integration', 'api', 'automation', 'workflow', 'data',
      'workday', 'salesforce', 'crm', 'hr', 'system', 'gdpr', 'compliance'
    ];
    
    const keywordMatches = relevantKeywords.filter(keyword => 
      description.includes(keyword)
    ).length;
    
    score += keywordMatches * 0.1;
    
    // Cognism specializes in European market, so GDPR-related activities are more relevant
    if (description.includes('gdpr') || description.includes('compliance')) {
      score += 0.2;
    }
    
    return Math.min(1.0, score);
  }

  private transformTriggerEvent(item: any, companyId: string): BusinessTrigger {
    return {
      id: item.event_id || `cognism-${Date.now()}-${Math.random()}`,
      companyId,
      type: this.mapTriggerType(item.event_type || item.category),
      title: item.title || item.event_name,
      description: item.description || item.summary,
      date: new Date(item.event_date || item.date),
      source: 'Cognism',
      priority: this.calculateTriggerPriority(item),
      relevanceScore: 0.5, // Will be enhanced by service
      suggestedActions: [], // Will be enhanced by service
    };
  }

  private mapTriggerType(eventType: string): BusinessTrigger['type'] {
    const typeLower = eventType?.toLowerCase() || '';
    
    if (typeLower.includes('funding') || typeLower.includes('investment')) {
      return 'funding_round';
    } else if (typeLower.includes('acquisition') || typeLower.includes('merger')) {
      return 'acquisition';
    } else if (typeLower.includes('leadership') || typeLower.includes('executive') || typeLower.includes('hire')) {
      return 'leadership_change';
    } else if (typeLower.includes('expansion') || typeLower.includes('office') || typeLower.includes('growth')) {
      return 'expansion';
    } else if (typeLower.includes('technology') || typeLower.includes('digital') || typeLower.includes('system')) {
      return 'technology_adoption';
    } else if (typeLower.includes('compliance') || typeLower.includes('gdpr')) {
      return 'compliance_requirement';
    }
    
    return 'digital_transformation';
  }

  private calculateTriggerPriority(item: any): 'high' | 'medium' | 'low' {
    const description = item.description?.toLowerCase() || '';
    const title = item.title?.toLowerCase() || item.event_name?.toLowerCase() || '';
    const content = `${title} ${description}`;
    
    const highPriorityKeywords = [
      'integration', 'api', 'workday', 'system migration', 'digital transformation',
      'gdpr compliance', 'data protection'
    ];
    
    const mediumPriorityKeywords = [
      'technology', 'automation', 'software', 'platform', 'data', 'compliance'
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