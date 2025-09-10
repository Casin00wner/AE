'use client';

import React, { useState, useEffect } from 'react';
import { ChopItUpSession, SessionQuestion, AnswerFeedback, PersonalityType } from '@/lib/chop-it-up/types';
import { getPersonalityCoach } from '@/lib/chop-it-up/personalities';

interface SessionInterfaceProps {
  session: ChopItUpSession;
  currentQuestion: SessionQuestion | null;
  onSubmitAnswer: (answer: string) => Promise<AnswerFeedback>;
  onEndSession: () => void;
  isLoading?: boolean;
}

export function SessionInterface({ 
  session, 
  currentQuestion, 
  onSubmitAnswer, 
  onEndSession,
  isLoading = false 
}: SessionInterfaceProps) {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(session.timeRemaining);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const coach = getPersonalityCoach(session.personality);

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          onEndSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onEndSession]);

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || !currentQuestion || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await onSubmitAnswer(answer.trim());
      setFeedback(result);
      setAnswer('');
    } catch (error) {
      console.error('Error submitting answer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getPersonalityColor = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return 'bg-pink-500';
      case 'hockey_coach':
        return 'bg-red-500';
      case 'tennjed':
        return 'bg-green-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getPersonalityIcon = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return '🤗';
      case 'hockey_coach':
        return '🏒';
      case 'tennjed':
        return '☮️';
      default:
        return '🎯';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading session...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Session Header */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{getPersonalityIcon(session.personality)}</div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{coach.name}</h2>
              <p className="text-sm text-gray-600">Chop It Up Session</p>
            </div>
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-white text-sm font-medium ${getPersonalityColor(session.personality)}`}>
              ⏱️ {formatTime(timeRemaining)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Question {session.currentQuestionIndex + 1} of {session.questions.length}
            </p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className="bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${getPersonalityColor(session.personality)}`}
              style={{ 
                width: `${(session.currentQuestionIndex / session.questions.length) * 100}%` 
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Question Section */}
      {currentQuestion && !feedback && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="text-xl">{getPersonalityIcon(session.personality)}</div>
              <div className="flex-1">
                <p className="text-lg text-gray-900 leading-relaxed">
                  {currentQuestion.personalityDelivery[session.personality]}
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  Category: {currentQuestion.category.replace('_', ' ')} • 
                  Difficulty: {currentQuestion.difficulty} • 
                  Type: {currentQuestion.type.replace('_', ' ')}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
                disabled={isSubmitting}
              />
              
              <div className="flex justify-between items-center">
                <button
                  onClick={onEndSession}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  End Session
                </button>
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!answer.trim() || isSubmitting}
                  className={`px-6 py-2 rounded-lg font-medium transition-all ${
                    answer.trim() && !isSubmitting
                      ? `${getPersonalityColor(session.personality)} text-white hover:opacity-90`
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Answer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Section */}
      {feedback && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="text-xl">{getPersonalityIcon(session.personality)}</div>
              <div className="flex-1">
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                  feedback.isCorrect 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-orange-100 text-orange-800'
                }`}>
                  {feedback.isCorrect ? '✅ Correct!' : '❌ Not quite'}
                  <span className="ml-2">+{feedback.score} points</span>
                </div>
                
                <p className="text-lg text-gray-900 mb-2">
                  {feedback.personalityResponse}
                </p>
                
                {feedback.explanation && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <p className="text-sm text-gray-700">{feedback.explanation}</p>
                  </div>
                )}
                
                <p className="text-sm text-gray-600 italic">
                  {feedback.encouragement}
                </p>
                
                {feedback.improvementTip && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      💡 <strong>Tip:</strong> {feedback.improvementTip}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-500">
                {feedback.nextQuestionPreview && (
                  <span>Next: {feedback.nextQuestionPreview}</span>
                )}
              </div>
              <button
                onClick={handleNextQuestion}
                className={`px-6 py-2 rounded-lg font-medium text-white transition-all ${getPersonalityColor(session.personality)} hover:opacity-90`}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session Stats */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-900">{session.score}</div>
            <div className="text-xs text-gray-500">Total Score</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{session.currentQuestionIndex}</div>
            <div className="text-xs text-gray-500">Questions Answered</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {Math.round((session.currentQuestionIndex / session.questions.length) * 100)}%
            </div>
            <div className="text-xs text-gray-500">Progress</div>
          </div>
        </div>
      </div>
    </div>
  );
}