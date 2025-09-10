/**
 * StackOne-specific context-aware responses for glossary terms
 * Provides intelligent responses based on sales context and customer situation
 */

import { GlossaryTerm } from './types';
import { SalesContext, PersonalityResponse } from '../personality/types';
import { StandardAgentPersonality } from '../personality/standard';
import { JonnySalesPersonality } from '../personality/jonny-sales';

export interface StackOneContext {
  customerIndustry?: string;
  customerSize?: 'startup' | 'smb' | 'enterprise';
  competitorMentioned?: string;
  dealStage?: string;
  technicalEvaluation?: boolean;
  aiAgentUseCase?: boolean;
  workdayCustomer?: boolean;
}

export class StackOneContextService {
  private standardAgent = new StandardAgentPersonality();
  private jonnyAgent = new JonnySalesPersonality();

  /**
   * Generate context-aware response for a glossary term
   */
  generateContextualResponse(
    term: GlossaryTerm,
    context: StackOneContext,
    personalityType: 'standard' | 'jonny_sales' = 'standard'
  ): PersonalityResponse {
    const salesContext = this.mapToSalesContext(context, term);
    const enhancedContent = this.enhanceTermWithContext(term, context);
    
    const agent = personalityType === 'jonny_sales' ? this.jonnyAgent : this.standardAgent;
    return agent.generateResponse(enhancedContent, salesContext);
  }

  /**
   * Get StackOne value proposition based on term and context
   */
  getValueProposition(term: GlossaryTerm, context: StackOneContext): string {
    const termName = term.term.toLowerCase();
    
    // AI Agent use cases
    if (context.aiAgentUseCase) {
      if (termName.includes('context-aware') || termName.includes('ai agent')) {
        return this.getAIAgentValueProp(context);
      }
      if (termName.includes('workday') || termName.includes('hris')) {
        return "Without StackOne, your AI agents can't access real employee data from Workday. We provide the data foundation that makes AI agents actually useful for HR and organizational tasks.";
      }
    }

    // Workday-specific positioning
    if (context.workdayCustomer || termName.includes('workday')) {
      return this.getWorkdayValueProp(context);
    }

    // Competitive positioning
    if (context.competitorMentioned) {
      return this.getCompetitiveValueProp(term, context);
    }

    // Enterprise vs SMB positioning
    if (context.customerSize === 'enterprise') {
      return this.getEnterpriseValueProp(term);
    }

    return term.salesContext || term.definition;
  }

  /**
   * Get objection handling response for technical concerns
   */
  handleTechnicalObjection(
    objection: string,
    context: StackOneContext,
    personalityType: 'standard' | 'jonny_sales' = 'standard'
  ): PersonalityResponse {
    const objectionLower = objection.toLowerCase();
    let response = '';

    if (objectionLower.includes('build') || objectionLower.includes('ourselves')) {
      response = this.getBuildVsBuyResponse(context);
    } else if (objectionLower.includes('complex') || objectionLower.includes('difficult')) {
      response = this.getComplexityResponse(context);
    } else if (objectionLower.includes('security') || objectionLower.includes('compliance')) {
      response = this.getSecurityResponse(context);
    } else if (objectionLower.includes('cost') || objectionLower.includes('expensive')) {
      response = this.getCostResponse(context);
    } else {
      response = this.getGenericObjectionResponse(objection, context);
    }

    const salesContext: SalesContext = {
      questionType: 'objection',
      customerSize: context.customerSize,
      competitorMentioned: context.competitorMentioned,
      dealStage: context.dealStage
    };

    const agent = personalityType === 'jonny_sales' ? this.jonnyAgent : this.standardAgent;
    return agent.generateResponse(response, salesContext);
  }

  private mapToSalesContext(context: StackOneContext, term: GlossaryTerm): SalesContext {
    return {
      customerIndustry: context.customerIndustry,
      customerSize: context.customerSize,
      competitorMentioned: context.competitorMentioned,
      dealStage: context.dealStage,
      questionType: this.determineQuestionType(term),
      urgency: context.technicalEvaluation ? 'high' : 'medium'
    };
  }

  private determineQuestionType(term: GlossaryTerm): SalesContext['questionType'] {
    if (term.category === 'Competition') return 'competitive';
    if (term.category === 'Technical Objections') return 'objection';
    if (term.category === 'Technical' || term.category === 'Workday') return 'technical';
    return 'glossary';
  }

  private enhanceTermWithContext(term: GlossaryTerm, context: StackOneContext): string {
    let enhanced = term.definition;
    
    // Add context-specific information
    const valueProposition = this.getValueProposition(term, context);
    if (valueProposition !== term.definition) {
      enhanced += `\n\nStackOne Value: ${valueProposition}`;
    }

    // Add usage examples relevant to context
    if (term.usageExamples && term.usageExamples.length > 0) {
      const relevantExamples = this.getRelevantExamples(term.usageExamples, context);
      if (relevantExamples.length > 0) {
        enhanced += `\n\nRelevant Examples:\n${relevantExamples.map(ex => `• ${ex}`).join('\n')}`;
      }
    }

    return enhanced;
  }

  private getRelevantExamples(examples: string[], context: StackOneContext): string[] {
    // Filter examples based on context
    return examples.filter(example => {
      const exampleLower = example.toLowerCase();
      
      if (context.aiAgentUseCase && exampleLower.includes('ai agent')) return true;
      if (context.workdayCustomer && exampleLower.includes('workday')) return true;
      if (context.customerSize === 'enterprise' && exampleLower.includes('enterprise')) return true;
      
      return true; // Include all examples if no specific filter matches
    });
  }

  private getAIAgentValueProp(context: StackOneContext): string {
    return "StackOne provides the data foundation that enables truly context-aware AI agents. Without unified API access to business systems like Workday, SharePoint, and other enterprise tools, AI agents are just expensive chatbots that can't access real business data or take meaningful actions.";
  }

  private getWorkdayValueProp(context: StackOneContext): string {
    if (context.customerSize === 'enterprise') {
      return "Workday integration is notoriously complex - 20+ authentication steps, SOAP APIs, and complex data models. StackOne has solved this complexity so your team can focus on building features instead of wrestling with Workday's integration challenges.";
    }
    return "StackOne eliminates the 6+ month Workday integration process. We handle the complex authentication, SOAP APIs, and data normalization so you can access employee data through simple REST calls.";
  }

  private getCompetitiveValueProp(term: GlossaryTerm, context: StackOneContext): string {
    const competitor = context.competitorMentioned?.toLowerCase();
    
    if (competitor?.includes('zapier')) {
      return "Unlike Zapier's simple trigger-action workflows, StackOne provides enterprise-grade data access with complex authentication, real-time sync, and proper error handling for mission-critical integrations.";
    }
    
    if (competitor?.includes('mulesoft')) {
      return "MuleSoft requires specialized expertise and 6-12 month implementations. StackOne provides the same enterprise connectivity with modern API design and weeks to deployment.";
    }
    
    if (competitor?.includes('direct') || competitor?.includes('build')) {
      return "Direct integrations seem cheaper upfront but total cost of ownership is 3-5x higher when you include authentication complexity, ongoing maintenance, security compliance, and opportunity cost of engineering resources.";
    }

    return term.competitiveInfo || "StackOne provides enterprise-grade integration capabilities with startup agility and modern developer experience.";
  }

  private getEnterpriseValueProp(term: GlossaryTerm): string {
    return `${term.definition}\n\nFor enterprise customers, this is particularly important because it affects security compliance, scalability, and integration with existing enterprise systems. StackOne provides enterprise-grade capabilities with the developer experience your team expects.`;
  }

  private getBuildVsBuyResponse(context: StackOneContext): string {
    return `I understand the "build vs buy" consideration. Here's the reality: Workday integration alone requires 6+ months of development time, complex authentication setup, SOAP API expertise, ongoing maintenance, and security compliance. 

The hidden costs include: authentication complexity (20+ steps for Workday), error handling and retry logic, rate limiting management, API version changes, security compliance (SOC 2, GDPR), and the opportunity cost of your engineering team not building core product features.

Total cost of ownership for direct integrations is typically 3-5x higher than using StackOne when you factor in all these hidden costs.`;
  }

  private getComplexityResponse(context: StackOneContext): string {
    return `Integration complexity is exactly why StackOne exists. Workday alone involves 20+ authentication steps, complex SOAP APIs, and intricate data models. Each HRIS system has different authentication methods, data formats, and API quirks.

We've solved this complexity once, for all customers. Instead of your team spending months learning Workday's authentication flow, you get simple REST APIs that work consistently across all providers.`;
  }

  private getSecurityResponse(context: StackOneContext): string {
    return `Security is a top priority for us. StackOne is SOC 2 Type II certified and handles all the security complexity of enterprise integrations. We manage secure authentication, data encryption, and compliance requirements (GDPR, HIPAA where applicable) so you don't have to build and maintain this expertise in-house.

Enterprise customers often find that achieving the same level of security compliance for direct integrations costs more than our entire platform.`;
  }

  private getCostResponse(context: StackOneContext): string {
    return `Let's look at the real costs. Direct Workday integration typically costs $200K+ in development time plus $50K+ annually in maintenance. StackOne provides the same capability for a fraction of that cost, with no maintenance overhead.

The bigger cost is opportunity cost - your engineering team can focus on building features that differentiate your product instead of becoming Workday integration experts.`;
  }

  private getGenericObjectionResponse(objection: string, context: StackOneContext): string {
    return `I understand your concern about "${objection}". This is a common consideration we hear from ${context.customerSize || 'enterprise'} customers. 

The key insight is that integration complexity grows exponentially with each system you need to connect. What starts as a simple integration project becomes a major engineering effort with ongoing maintenance overhead.

StackOne has solved these problems once, for all customers, so you can focus on your core product instead of becoming integration experts.`;
  }
}