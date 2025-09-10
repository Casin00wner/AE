/**
 * Production-ready error handling utility
 */

import { logger } from './logger';
import { AgentContext, AgentResponse } from '../agent/integration';

export interface ErrorContext {
  userId?: string;
  component: string;
  action: string;
  input?: any;
  timestamp: Date;
}

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly context?: ErrorContext;

  constructor(
    message: string,
    code: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    context?: ErrorContext
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.context = context;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: ErrorContext) {
    super(message, 'VALIDATION_ERROR', 400, true, context);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, context?: ErrorContext) {
    super(`${resource} not found`, 'NOT_FOUND', 404, true, context);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized', context?: ErrorContext) {
    super(message, 'UNAUTHORIZED', 401, true, context);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded', context?: ErrorContext) {
    super(message, 'RATE_LIMIT', 429, true, context);
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string, context?: ErrorContext) {
    super(`${service} service error: ${message}`, 'EXTERNAL_SERVICE_ERROR', 502, true, context);
  }
}

export class ErrorHandler {
  /**
   * Handle agent-specific errors with graceful fallbacks
   */
  handleAgentError(error: unknown, context: AgentContext): AgentResponse {
    const errorId = this.generateErrorId();
    
    if (error instanceof AppError) {
      logger.agentError(`Agent error: ${error.message}`, error, {
        userId: context.userId,
        errorId,
        code: error.code,
        component: 'agent'
      });

      return this.createGracefulResponse(error, context, errorId);
    }

    if (error instanceof Error) {
      logger.agentError(`Unexpected agent error: ${error.message}`, error, {
        userId: context.userId,
        errorId,
        component: 'agent'
      });

      return this.createGenericErrorResponse(context, errorId);
    }

    logger.agentError('Unknown agent error', new Error(String(error)), {
      userId: context.userId,
      errorId,
      component: 'agent'
    });

    return this.createGenericErrorResponse(context, errorId);
  }

  /**
   * Handle API errors with appropriate HTTP responses
   */
  handleApiError(error: unknown, req?: any): {
    statusCode: number;
    message: string;
    code: string;
    errorId: string;
  } {
    const errorId = this.generateErrorId();

    if (error instanceof AppError) {
      logger.error(`API error: ${error.message}`, {
        error,
        errorId,
        code: error.code,
        userId: req?.user?.id,
        path: req?.path,
        method: req?.method
      });

      return {
        statusCode: error.statusCode,
        message: error.isOperational ? error.message : 'Internal server error',
        code: error.code,
        errorId
      };
    }

    if (error instanceof Error) {
      logger.error(`Unexpected API error: ${error.message}`, {
        error,
        errorId,
        userId: req?.user?.id,
        path: req?.path,
        method: req?.method
      });
    }

    return {
      statusCode: 500,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
      errorId
    };
  }

  /**
   * Create graceful agent response for known errors
   */
  private createGracefulResponse(error: AppError, context: AgentContext, errorId: string): AgentResponse {
    let content: string;
    let suggestions: string[] = [];

    switch (error.code) {
      case 'VALIDATION_ERROR':
        content = context.personality === 'jonny_sales'
          ? "Hold up there, partner. That input doesn't look quite right. Let's try that again with the correct format."
          : "I need a bit more information to help you properly. Could you please rephrase your request?";
        suggestions = ['Try rephrasing your question', 'Check input format', 'Get help with syntax'];
        break;

      case 'NOT_FOUND':
        content = context.personality === 'jonny_sales'
          ? "Couldn't find what you're looking for, but hey - better to be a smart ass than a dumb ass. Let me suggest some alternatives."
          : "I couldn't find exactly what you're looking for. Here are some related options that might help.";
        suggestions = ['Search related terms', 'Browse categories', 'Contact support'];
        break;

      case 'RATE_LIMIT':
        content = context.personality === 'jonny_sales'
          ? "Whoa there, speed racer! You're asking questions faster than I can think. Take a breath and try again in a moment."
          : "You're asking questions quite quickly. Please wait a moment before trying again.";
        suggestions = ['Wait and retry', 'Review previous responses'];
        break;

      case 'EXTERNAL_SERVICE_ERROR':
        content = context.personality === 'jonny_sales'
          ? "Looks like one of our external services is having a moment. SW SW SW - some will work, some won't, so what! Let's try something else."
          : "I'm having trouble connecting to an external service. Let me try to help you with what I have available.";
        suggestions = ['Try again later', 'Use offline features', 'Contact support'];
        break;

      default:
        return this.createGenericErrorResponse(context, errorId);
    }

    return {
      content,
      personality: context.personality,
      suggestions,
      analytics: {
        interaction: 'error_response',
        context: error.code,
        timestamp: new Date()
      }
    };
  }

  /**
   * Create generic error response for unknown errors
   */
  private createGenericErrorResponse(context: AgentContext, errorId: string): AgentResponse {
    const content = context.personality === 'jonny_sales'
      ? `Something went sideways there, but don't worry - even the best of us hit bumps. I've logged this issue (${errorId}) and we'll get it sorted. In the meantime, what else can I help you with?`
      : `I encountered an unexpected issue while processing your request. I've logged this error (${errorId}) for our team to review. How else can I assist you?`;

    return {
      content,
      personality: context.personality,
      suggestions: [
        'Try a different question',
        'Return to main menu',
        'Contact support'
      ],
      analytics: {
        interaction: 'error_response',
        context: 'generic_error',
        timestamp: new Date()
      }
    };
  }

  /**
   * Generate unique error ID for tracking
   */
  private generateErrorId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if error should be retried
   */
  isRetryableError(error: unknown): boolean {
    if (error instanceof AppError) {
      return ['EXTERNAL_SERVICE_ERROR', 'RATE_LIMIT'].includes(error.code);
    }
    return false;
  }

  /**
   * Sanitize error for client response (remove sensitive data)
   */
  sanitizeError(error: AppError): Partial<AppError> {
    return {
      message: error.isOperational ? error.message : 'Internal server error',
      code: error.code,
      statusCode: error.statusCode
    };
  }
}

export const errorHandler = new ErrorHandler();