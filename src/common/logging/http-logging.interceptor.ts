import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Request } from 'express';
import { buildRequestLogMeta, logError } from './app-logger';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest<Request>();
    return next.handle().pipe(
      catchError((error) => {
        logError('HTTP', 'Unhandled request error', error, buildRequestLogMeta(req));
        return throwError(() => error);
      }),
    );
  }
}
