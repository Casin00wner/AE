/**
 * Personality Selector Component
 * Allows users to choose and switch between agent personalities
 */

'use client';

import { useState, useEffect } from 'react';
import { AgentPersonalityService } from '@/lib/personality';
import { PersonalityType } from '@/lib/personality/types';

interface PersonalitySelectorProps {
  userId: string;
  onPersonalityChange?: (personality: PersonalityType) => void;
}

export function PersonalitySelector({ userId, onPersonalityChange }: PersonalitySelectorProps) {
  const [service] = useState(() => new AgentPersonalityService());
  const [currentPersonality, setCurrentPersonality] = useState<PersonalityType>('standard');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setCurrentPersonality(service.getUserPersonality(userId));
  }, [service, userId]);

  const handlePersonalityChange = async (personality: PersonalityType) => {
    setIsLoading(true);
    
    const success = service.switchPersonality(userId, personality);
    
    if (success) {
      setCurrentPersonality(personality);
      onPersonalityChange?.(personality);
    }
    
    setIsLoading(false);
  };

  const personalityComparison = service.getPersonalityComparison();

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Choose Your Agent Personality</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {personalityComparison.map((personality) => (
          <div
            key={personality.type}
            className={`border rounded-lg p-4 cursor-pointer transition-all ${
              currentPersonality === personality.type
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => handlePersonalityChange(personality.type)}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{personality.name}</h4>
              {currentPersonality === personality.type && (
                <span className="text-blue-500 text-sm font-medium">Active</span>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-3">{personality.description}</p>
            
            <div className="mb-3">
              <h5 className="text-xs font-medium text-gray-700 mb-1">Characteristics:</h5>
              <ul className="text-xs text-gray-600 space-y-1">
                {personality.characteristics.slice(0, 3).map((char, index) => (
                  <li key={index}>• {char}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h5 className="text-xs font-medium text-gray-700 mb-1">Best For:</h5>
              <ul className="text-xs text-gray-600 space-y-1">
                {personality.bestFor.slice(0, 2).map((use, index) => (
                  <li key={index}>• {use}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      
      {isLoading && (
        <div className="mt-4 text-center">
          <span className="text-sm text-gray-500">Switching personality...</span>
        </div>
      )}
    </div>
  );
}

export default PersonalitySelector;