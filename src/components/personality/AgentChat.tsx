/**
 * Agent Chat Component
 * Demonstrates personality-based responses in a chat interface
 */

'use client';

import { useState } from 'react';
import { AgentPersonalityService } from '@/lib/personality';
import { PersonalityType, SalesContext } from '@/lib/personality/types';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  personality?: PersonalityType;
  tone?: string;
  confidence?: number;
}

interface AgentChatProps {
  userId: string;
  personality: PersonalityType;
}

export function AgentChat({ userId, personality }: AgentChatProps) {
  const [service] = useState(() => new AgentPersonalityService());
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Set user's personality
  useState(() => {
    service.switchPersonality(userId, personality);
  });

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Determine context based on message content
      const context: SalesContext = {
        questionType: determineQuestionType(input),
        dealStage: 'discovery' // Default for demo
      };

      const response = service.getPersonalityResponse(userId, input, context);

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.content,
        isUser: false,
        timestamp: new Date(),
        personality,
        tone: response.tone,
        confidence: response.confidence
      };

      setMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      console.error('Error getting agent response:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, I encountered an error. Please try again.',
        isUser: false,
        timestamp: new Date(),
        personality
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setInput('');
    }
  };

  const determineQuestionType = (message: string): SalesContext['questionType'] => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('what is') || lowerMessage.includes('define') || lowerMessage.includes('explain')) {
      return 'glossary';
    }
    if (lowerMessage.includes('competitor') || lowerMessage.includes('vs') || lowerMessage.includes('compare')) {
      return 'competitive';
    }
    if (lowerMessage.includes('objection') || lowerMessage.includes('expensive') || lowerMessage.includes('too much')) {
      return 'objection';
    }
    if (lowerMessage.includes('technical') || lowerMessage.includes('api') || lowerMessage.includes('integration')) {
      return 'technical';
    }
    
    return 'general';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md h-96 flex flex-col">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-gray-900">
          Chat with {service.getPersonality(personality)?.name}
        </h3>
        <p className="text-sm text-gray-600">
          {service.getPersonality(personality)?.description}
        </p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <p>{service.getGreeting(userId)}</p>
            <p className="text-sm mt-2">Ask me anything about sales, competitors, or terminology!</p>
          </div>
        )}
        
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.isUser
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              {!message.isUser && message.confidence && (
                <div className="mt-2 text-xs opacity-75">
                  <span>Tone: {message.tone}</span>
                  <span className="ml-2">Confidence: {message.confidence}%</span>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
              <p className="text-sm">Thinking...</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4 border-t">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default AgentChat;