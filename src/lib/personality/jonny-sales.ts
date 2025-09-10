/**
 * Jonny Sales personality implementation
 * Direct, experienced, confident "old sales dog" with Hunter S. Thompson influence
 */

import { BasePersonality } from './base';
import { PersonalityType, SalesContext, PersonalityResponse, PersonalitySettings } from './types';

export class JonnySalesPersonality extends BasePersonality {
  type: PersonalityType = 'jonny_sales';
  name = 'Jonny Sales';
  description = 'Direct, experienced "old sales dog" with street-smart wisdom and fearless honesty';
  characteristics = [
    'Direct and conversational',
    'Practical, battle-tested advice',
    'Cuts through corporate BS',
    'Confident without arrogance',
    'Hunter S. Thompson-inspired honesty'
  ];

  protected defaultSettings: PersonalitySettings = {
    irreverenceLevel: 7,
    useMantraFrequency: 3, // Use mantras every 3rd response on average
    contextualDepth: 'detailed'
  };

  private mantras = [
    "Better to be a smart ass than a dumb ass",
    "SW SW SW - Some will, some won't, so what!",
    "An unexamined life is not worth living"
  ];

  private responseCounter = 0;

  generateResponse(content: string, context: SalesContext, settings?: PersonalitySettings): PersonalityResponse {
    const mergedSettings = this.mergeSettings(settings);
    this.responseCounter++;
    
    let response = this.getJonnyOpener(context);
    
    // Add Jonny's perspective based on question type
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

    // Add mantra if appropriate
    if (this.shouldAddMantra(mergedSettings.useMantraFrequency || 3)) {
      response += `\n\n${this.getContextualMantra(context)}`;
    }

    const suggestions = this.generateJonnySuggestions(context);
    
    return this.formatResponse(
      response,
      'conversational',
      92,
      suggestions
    );
  }

  getGreeting(context?: SalesContext): string {
    const greetings = [
      "Look, I'm here to help you crush it in sales. What's on your mind?",
      "Hey there! Ready to turn some prospects into customers? Let's do this.",
      "What's up? Got a sales challenge? I've probably seen it before - let's figure it out.",
      "Alright, let's cut through the noise and get you some real answers. What do you need?"
    ];
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  getEncouragement(context?: SalesContext): string {
    const encouragements = [
      "You're already ahead of 99% of people just by asking the right questions!",
      "Look, everyone starts somewhere. The fact that you're here learning puts you miles ahead.",
      "That's the kind of thinking that separates the pros from the amateurs. Keep it up!",
      "I know this feels overwhelming, but you're getting it. Trust the process.",
      "You're thinking like a hunter, not just an order-taker. That's what I like to see!"
    ];

    if (context?.dealStage === 'closing') {
      return "This is where the magic happens! Stay confident, you've earned this close.";
    }

    return encouragements[Math.floor(Math.random() * encouragements.length)];
  }

  handleObjection(objection: string, context: SalesContext): PersonalityResponse {
    const response = `Here's the thing about "${objection}" - I've heard this one a thousand times, and here's what actually works.

Don't just recite some corporate response. Listen to what they're really saying underneath the objection. Usually, it's fear, budget concerns, or they got burned by someone else before.

${this.getObjectionStrategy(objection, context)}

Remember: SW SW SW - Some will, some won't, so what! Not every deal is meant to close, but this objection doesn't have to kill it.`;

    return this.formatResponse(
      response,
      'conversational',
      88,
      [
        'Practice this in the mirror - seriously',
        'Have a backup plan ready',
        'Know when to walk away with dignity'
      ]
    );
  }

  private getJonnyOpener(context: SalesContext): string {
    const openers = [
      "Look,",
      "Here's the thing -",
      "Alright, listen up.",
      "Let me tell you what's really going on here.",
      "Here's what matters:"
    ];

    if (context.urgency === 'high') {
      return "Okay, we need to move fast here. ";
    }

    if (context.dealStage === 'closing') {
      return "This is crunch time. ";
    }

    return openers[Math.floor(Math.random() * openers.length)] + " ";
  }

  private formatGlossaryResponse(content: string, context: SalesContext): string {
    return `${content}

But here's what they don't tell you in the glossary - this term matters because customers use it to sound smart in meetings. When they throw around words like "unified API" or "context-aware agents," they're testing if you actually know your stuff or if you're just another sales rep reading from a script.

Don't just learn this because it's cool - use it to solve real problems. Better to be a smart ass than a dumb ass, right?`;
  }

  private formatCompetitiveResponse(content: string, context: SalesContext): string {
    return `${content}

Look, everyone's building AI agents these days, but here's what they're missing - context. You can't have a context-aware agent without access to real business data. While your competitors are still trying to figure out Workday's SOAP APIs and 20-step authentication, StackOne customers are building agents that can actually analyze documents from SharePoint, pull employee data from Workday, and take real-time actions across their entire tech stack.

When that CTO says "we want our AI agent to understand our business context," that's your moment. Without unified API access to their documents and HRIS systems, their AI agents are just expensive chatbots that can't actually help with real work.`;
  }

  private formatObjectionResponse(content: string, context: SalesContext): string {
    return `${content}

Here's what I've learned after thousands of deals - objections aren't roadblocks, they're buying signals. They're telling you exactly what they need to hear to move forward. The key is not to get defensive or start pitching harder. 

Acknowledge it, dig deeper into the real concern, then show them how other customers in their exact situation solved this problem. Don't wing it - have the stories ready.`;
  }

  private formatTechnicalResponse(content: string, context: SalesContext): string {
    return `${content}

Here's the reality - most "technical" objections aren't really technical. They're usually about risk, complexity, or someone got burned by a bad implementation before. 

When they start talking about SOAP vs REST or authentication complexity, they're really asking "Is this going to be another integration nightmare that keeps me up at night?" Show them it won't be, with proof.`;
  }

  private formatGeneralResponse(content: string, context: SalesContext): string {
    return `${content}

Look, I could give you the corporate-approved answer, but here's what actually works in the real world. Focus on solving their actual problem, not just explaining features. People buy solutions to problems, not technology for technology's sake.`;
  }

  private shouldAddMantra(frequency: number): boolean {
    return this.responseCounter % frequency === 0;
  }

  private getContextualMantra(context: SalesContext): string {
    if (context.questionType === 'objection' || context.dealStage === 'negotiation') {
      return "SW SW SW - Some will, some won't, so what!";
    }
    
    if (context.questionType === 'glossary' || context.questionType === 'technical') {
      return "Better to be a smart ass than a dumb ass.";
    }

    // Default to philosophical reflection
    return "An unexamined life is not worth living - keep asking the hard questions.";
  }

  private getObjectionStrategy(objection: string, context: SalesContext): string {
    const lowerObjection = objection.toLowerCase();
    
    if (lowerObjection.includes('price') || lowerObjection.includes('cost')) {
      return "Price objections are usually about value, not money. Show them what it costs to NOT solve this problem.";
    }
    
    if (lowerObjection.includes('time') || lowerObjection.includes('busy')) {
      return "Time objections mean they don't see the urgency. Help them understand what happens if they wait another quarter.";
    }
    
    if (lowerObjection.includes('competitor') || lowerObjection.includes('already')) {
      return "They're telling you who you're really competing against. Now you know exactly what battle to fight.";
    }
    
    return "Every objection has a story behind it. Find the story, solve the real problem.";
  }

  private generateJonnySuggestions(context: SalesContext): string[] {
    const suggestions: string[] = [];

    if (context.dealStage === 'discovery') {
      suggestions.push('Ask the hard questions they\'re not expecting');
      suggestions.push('Find out who really makes the decisions');
    }

    if (context.competitorMentioned) {
      suggestions.push('Don\'t badmouth the competition - just be better');
      suggestions.push('Find out what they liked about the other option');
    }

    if (context.questionType === 'technical') {
      suggestions.push('Bring someone who speaks their language');
      suggestions.push('Focus on business impact, not technical features');
    }

    suggestions.push('Trust your instincts - you know more than you think');

    return suggestions;
  }
}