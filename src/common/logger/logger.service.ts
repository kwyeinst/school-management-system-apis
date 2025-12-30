import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

@Injectable()
export class LoggerService implements NestLoggerService {
  private context?: string;

  constructor(private configService: ConfigService) {}

  setContext(context: string) {
    this.context = context;
  }

  log(message: string, context?: string) {
    this.printLog(LogLevel.INFO, message, context);
  }

  error(message: string, trace?: string, context?: string) {
    this.printLog(LogLevel.ERROR, message, context, trace);
  }

  warn(message: string, context?: string) {
    this.printLog(LogLevel.WARN, message, context);
  }

  debug(message: string, context?: string) {
    this.printLog(LogLevel.DEBUG, message, context);
  }

  private printLog(
    level: LogLevel,
    message: string,
    context?: string,
    trace?: string,
  ) {
    const timestamp = new Date().toISOString();
    const ctx = context || this.context || 'Application';
    const env = this.configService.get('nodeEnv');

    const logObject = {
      timestamp,
      level,
      context: ctx,
      message,
      ...(trace && { trace }),
      ...(env && { environment: env }),
    };

    // In production, you might want to use a proper logging library like Winston or Pino
    // For now, we'll use console with structured output
    const logString = JSON.stringify(logObject);

    switch (level) {
      case LogLevel.ERROR:
        console.error(logString);
        break;
      case LogLevel.WARN:
        console.warn(logString);
        break;
      case LogLevel.DEBUG:
        if (env === 'development') {
          console.debug(logString);
        }
        break;
      default:
        console.log(logString);
    }
  }
}
