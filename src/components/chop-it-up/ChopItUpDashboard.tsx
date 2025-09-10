'use client';

import React, { useState, useCallback } from 'react';
import { PersonalityType, ChopItUpSession, SessionQuestion, AnswerFeedback, SessionSummary } from '@/lib/chop-it-up/types';
import { chopItUpService } from '@/lib/chop-it-up/service';
import { PersonalitySelector } from './PersonalitySelector';
import { SessionInterface } from './SessionInterface';
import { SessionSummaryComponent } from './SessionSummary';

type DashboardState = 'selection' | 'session' | 'summary';

export function ChopItUpDashboard() {
  const [state, setState] = useState<DashboardState>('selection');
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityType | undefined>();
  const [currentSession, setCurrentSession] = useState<ChopItUpSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<SessionQuestion | null>(null);
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock user ID - in real app this would come from auth
  const userId = 'demo-user-123';

  const handlePersonalitySelect = (personality: PersonalityType) => {
    setSelectedPersonality(personality);
  };

  const handleStartSession = async () => {
    if (!selectedPersonality) return;

    setIsLoading(true);
    try {
      const session = await chopItUpService.startChopItUpSession(userId, selectedPersonality);
      const firstQuestion = await chopItUpService.getNextQuestion(session.id);
      
      setCurrentSession(session);
      setCurrentQuestion(firstQuestion);
      setState('session');
    } catch (error) {
      console.error('Error starting session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = useCallback(async (answer: string): Promise<AnswerFeedback> => {
    if (!currentSession || !currentQuestion) {
      throw new Error('No active session or question');
    }

    const feedback = await chopItUpService.submitAnswer(currentSession.id, currentQuestion.id, answer);
    
    // Get next question after a short delay to show feedback
    setTimeout(async () => {
      const nextQuestion = await chopItUpService.getNextQuestion(currentSession.id);
      if (nextQuestion) {
        setCurrentQuestion(nextQuestion);
      } else {
        // Session is complete
        handleEndSession();
      }
    }, 100);

    return feedback;
  }, [currentSession, currentQuestion]);

  const handleEndSession = async () => {
    if (!currentSession) return;

    try {
      const summary = await chopItUpService.endSession(currentSession.id);
      setSessionSummary(summary);
      setState('summary');
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  const handleStartNewSession = () => {
    setCurrentSession(null);
    setCurrentQuestion(null);
    setSessionSummary(null);
    setSelectedPersonality(undefined);
    setState('selection');
  };

  const handleViewHistory = () => {
    // TODO: Implement history view
    console.log('View history clicked');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Chop It Up</h1>
              <p className="text-sm text-gray-600">10-minute rapid-fire learning sessions</p>
            </div>
            <div className="text-4xl">🎯</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {state === 'selection' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Ready to Chop It Up? 🔥
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Choose your coach and dive into 10 minutes of rapid-fire learning. 
                Practice objection handling, test your knowledge, and level up your sales game!
              </p>
            </div>

            <PersonalitySelector
              selectedPersonality={selectedPersonality}
              onPersonalitySelect={handlePersonalitySelect}
              disabled={isLoading}
            />

            {selectedPersonality && (
              <div className="text-center">
                <button
                  onClick={handleStartSession}
                  disabled={isLoading}
                  className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Starting Session...' : 'Start 10-Minute Session'}
                </button>
              </div>
            )}
          </div>
        )}

        {state === 'session' && currentSession && (
          <SessionInterface
            session={currentSession}
            currentQuestion={currentQuestion}
            onSubmitAnswer={handleSubmitAnswer}
            onEndSession={handleEndSession}
            isLoading={isLoading}
          />
        )}

        {state === 'summary' && sessionSummary && (
          <SessionSummaryComponent
            summary={sessionSummary}
            onStartNewSession={handleStartNewSession}
            onViewHistory={handleViewHistory}
          />
        )}
      </div>

      {/* Footer */}
      <div className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500">
            <p className="text-sm">
              💡 <strong>Pro Tip:</strong> Try different coaches to find your preferred learning style. 
              Each one offers unique insights and motivation!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}