/**
 * Production-ready logging utility
 */

export interface LogContext {
  userId?: string;
  sessionId?: string;
  dealId?: string;
  component?: string;
  action?: string;
  [key: string]: any;
}

export interface LogEntry {
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  context?: LogContext;
  timestamp: Date;
  stack?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';
  private logLevel = process.env.LOG_LEVEL || 'info';

  private shouldLog(level: string): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= currentLevelIndex;
  }

  private formatMessage(entry: LogEntry): string {
    const timestamp = entry.timestamp.toISOString();
    const level = entry.level.toUpperCase().padEnd(5);
    const context = entry.context ? JSON.stringify(entry.context) : '';
    
    return `[${timestamp}] ${level} ${entry.message} ${context}`;
  }

  private async sendToExternalService(entry: LogEntry): Promise<void> {
    // In production, send to logging service (e.g., DataDog, LogRocket, etc.)
    if (!this.isDevelopment && entry.level === 'error') {
      try {
        // Example: Send to external logging service
        // await fetch('/api/logs', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(entry)
        // });
      } catch (error) {
        console.error('Failed to send log to external service:', error);
      }
    }
  }

  debug(message: string, context?: LogContext): void {
    if (!this.shouldLog('debug')) return;

    const entry: LogEntry = {
      level: 'debug',
      message,
      context,
      timestamp: new Date()
    };

    if (this.isDevelopment) {
      console.debug(this.formatMessage(entry));
    }
  }

  info(message: string, context?: LogContext): void {
    if (!this.shouldLog('info')) return;

    const entry: LogEntry = {
      level: 'info',
      message,
      context,
      timestamp: new Date()
    };

    if (this.isDevelopment) {
      console.info(this.formatMessage(entry));
    }

    this.sendToExternalService(entry);
  }

  warn(message: string, context?: LogContext): void {
    if (!this.shouldLog('warn')) return;

    const entry: LogEntry = {
      level: 'warn',
      message,
      context,
      timestamp: new Date()
    };

    if (this.isDevelopment) {
      console.warn(this.formatMessage(entry));
    }

    this.sendToExternalService(entry);
  }

  error(message: string, context?: LogContext & { error?: Error }): void {
    if (!this.shouldLog('error')) return;

    const entry: LogEntry = {
      level: 'error',
      message,
      context,
      timestamp: new Date(),
      stack: context?.error?.stack
    };

    if (this.isDevelopment) {
      console.error(this.formatMessage(entry));
      if (context?.error) {
        console.error(context.error);
      }
    }

    this.sendToExternalService(entry);
  }

  // Agent-specific logging methods
  agentInteraction(message: string, context: LogContext): void {
    this.info(`[AGENT] ${message}`, { ...context, component: 'agent' });
  }

  agentError(message: string, error: Error, context: LogContext): void {
    this.error(`[AGENT] ${message}`, { ...context, error, component: 'agent' });
  }

  performanceLog(action: string, duration: number, context?: LogContext): void {
    this.info(`[PERFORMANCE] ${action} completed in ${duration}ms`, {
      ...context,
      component: 'performance',
      duration
    });
  }

  securityLog(message: string, context: LogContext): void {
    this.warn(`[SECURITY] ${message}`, { ...context, component: 'security' });
  }
}

export const logger = new Logger();