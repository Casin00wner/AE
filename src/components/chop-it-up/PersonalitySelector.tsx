'use client';

import React from 'react';
import { PersonalityType, PersonalityCoach } from '@/lib/chop-it-up/types';
import { getAllPersonalities } from '@/lib/chop-it-up/personalities';

interface PersonalitySelectorProps {
  selectedPersonality?: PersonalityType;
  onPersonalitySelect: (personality: PersonalityType) => void;
  disabled?: boolean;
}

export function PersonalitySelector({ 
  selectedPersonality, 
  onPersonalitySelect, 
  disabled = false 
}: PersonalitySelectorProps) {
  const personalities = getAllPersonalities();

  const getPersonalityIcon = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return '🤗'; // Hugging face for nurturing
      case 'hockey_coach':
        return '🏒'; // Hockey stick for coach
      case 'tennjed':
        return '☮️'; // Peace sign for hippie
      default:
        return '🎯';
    }
  };

  const getPersonalityColor = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return 'bg-pink-50 border-pink-200 hover:bg-pink-100';
      case 'hockey_coach':
        return 'bg-red-50 border-red-200 hover:bg-red-100';
      case 'tennjed':
        return 'bg-green-50 border-green-200 hover:bg-green-100';
      default:
        return 'bg-gray-50 border-gray-200 hover:bg-gray-100';
    }
  };

  const getSelectedColor = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return 'bg-pink-100 border-pink-400 ring-pink-300';
      case 'hockey_coach':
        return 'bg-red-100 border-red-400 ring-red-300';
      case 'tennjed':
        return 'bg-green-100 border-green-400 ring-green-300';
      default:
        return 'bg-blue-100 border-blue-400 ring-blue-300';
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">
        Choose Your Coach
      </h3>
      <p className="text-sm text-gray-600">
        Each coach has a unique teaching style. Pick the one that matches your mood and learning preference.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {personalities.map((coach) => (
          <button
            key={coach.id}
            onClick={() => onPersonalitySelect(coach.id)}
            disabled={disabled}
            className={`
              p-4 rounded-lg border-2 text-left transition-all duration-200
              ${selectedPersonality === coach.id 
                ? `${getSelectedColor(coach.id)} ring-2` 
                : getPersonalityColor(coach.id)
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl">{getPersonalityIcon(coach.id)}</div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{coach.name}</h4>
                <p className="text-sm text-gray-600 mt-1">{coach.description}</p>
                <div className="mt-2">
                  <p className="text-xs text-gray-500 font-medium">Best for:</p>
                  <p className="text-xs text-gray-500">{coach.bestFor.slice(0, 2).join(', ')}</p>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}