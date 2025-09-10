/**
 * Standard Agent personality implementation
 * Professional, supportive, structured approach
 */

import { BasePersonality } from './base';
import { PersonalityType, SalesContext, PersonalityResponse, PersonalitySettings } from './types';

export class StandardAgentPersonality extends BasePersonality {
  type: PersonalityType = 'standard';
  name = 'Standard Agent';
  description = 'Professional, supportive, and structured guidance focused on best practices';
  characteristics = [
    'Professional tone',
    'Clear and methodical communication',
    'Process-oriented approach',
    'Best practices focused',
    'Encouraging and supportive'
  ];

  protected defaultSettings: PersonalitySettings = {
    professionalismLevel: 8,
    contextualDepth: 'detailed'
  };

  generateResponse(content: string, context: SalesContext, settings?: PersonalitySettings): PersonalityResponse {
    const mergedSettings = this.mergeSettings(settings);
    const contextPrefix = this.getContextualPrefix(context);
    
    let response = contextPrefix;
    
    // Add professional structure based on question type
    switch (context.questionType) {
      case 'glossary':
        response += this.formatGlossaryResponse(content, context);
        break;
      case 'competitive':
        response += this.formatCompetitiveResponse(content, context);
        break;
      case 'objection':
        response += this.formatObjectionResponse(content, context);
        break;
      case 'technical':
        response += this.formatTechnicalResponse(content, context);
        break;
      default:
        response += this.formatGeneralResponse(content, context);
    }

    const suggestions = this.generateSuggestions(context);
    
    return this.formatResponse(
      response,
      'professional',
      85,
      suggestions
    );
  }

  getGreeting(context?: SalesContext): string {
    const greetings = [
      "Hello! I'm here to help you succeed in your sales activities.",
      "Good to see you! What can I assist you with today?",
      "Welcome! I'm ready to provide guidance and support for your sales needs.",
      "Hi there! Let's work together to achieve your sales objectives."
    ];
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  getEncouragement(context?: SalesContext): string {
    const encouragements = [
      "You're making great progress. Keep up the excellent work!",
      "That's a thoughtful approach. You're on the right track.",
      "Excellent question! This shows you're thinking strategically.",
      "You're demonstrating strong sales acumen with this inquiry.",
      "This is exactly the kind of preparation that leads to success."
    ];

    if (context?.dealStage === 'closing') {
      return "You're in the final stretch! Stay focused and confident in your approach.";
    }

    return encouragements[Math.floor(Math.random() * encouragements.length)];
  }

  handleObjection(objection: string, context: SalesContext): PersonalityResponse {
    const response = `I understand this objection. Let me provide a structured approach to address "${objection}". 

First, acknowledge the concern professionally. Then, provide relevant data or case studies that address their specific situation. Finally, guide the conversation toward next steps that move the deal forward.

Based on your customer context, here's a recommended response framework...`;

    return this.formatResponse(
      response,
      'professional',
      90,
      [
        'Practice this response before your next call',
        'Prepare supporting materials and case studies',
        'Consider scheduling a technical deep-dive session'
      ]
    );
  }

  private formatGlossaryResponse(content: string, context: SalesContext): string {
    return `Here's a comprehensive explanation: ${content}

This term is particularly relevant in ${context.customerIndustry || 'your industry'} because it directly impacts how customers evaluate integration solutions. Understanding this concept will help you communicate more effectively with technical stakeholders.`;
  }

  private formatCompetitiveResponse(content: string, context: SalesContext): string {
    return `Based on current market analysis: ${content}

When positioning against ${context.competitorMentioned || 'competitors'}, focus on our unique value proposition and provide concrete examples of customer success. I recommend preparing specific case studies that demonstrate our advantages.`;
  }

  private formatObjectionResponse(content: string, context: SalesContext): string {
    return `Here's a proven approach to handle this objection: ${content}

Remember to listen actively, acknowledge their concern, and then provide evidence-based responses. This builds trust and demonstrates your expertise.`;
  }

  private formatTechnicalResponse(content: string, context: SalesContext): string {
    return `Technical explanation: ${content}

For ${context.customerSize || 'your customer'} organizations, this technical aspect is crucial because it affects implementation complexity and long-term maintenance. Consider involving our technical team for deeper discussions.`;
  }

  private formatGeneralResponse(content: string, context: SalesContext): string {
    return `${content}

I recommend documenting this information and sharing it with your team for alignment. This will help ensure consistent messaging across all customer touchpoints.`;
  }

  private generateSuggestions(context: SalesContext): string[] {
    const suggestions: string[] = [];

    if (context.dealStage === 'discovery') {
      suggestions.push('Prepare discovery questions for your next call');
      suggestions.push('Research the customer\'s current tech stack');
    }

    if (context.competitorMentioned) {
      suggestions.push('Review competitive battle cards');
      suggestions.push('Prepare differentiation talking points');
    }

    if (context.questionType === 'technical') {
      suggestions.push('Consider scheduling a technical deep-dive');
      suggestions.push('Involve solution engineering if needed');
    }

    return suggestions;
  }
}