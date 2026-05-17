import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { initApplicationDataSources } from './database/init-data-sources';
import { setupSwagger } from './swagger';
import { appLogger, logError, logInfo } from './common/logging/app-logger';
import { requestLoggingMiddleware } from './common/logging/request-logging.middleware';
import { HttpLoggingInterceptor } from './common/logging/http-logging.interceptor';

const PORT = 5080;

export async function bootstrap() {
  try {
    await initApplicationDataSources();
    const app = await NestFactory.create(AppModule);
    app.useLogger(appLogger);
    app.use(requestLoggingMiddleware);
    app.useGlobalInterceptors(new HttpLoggingInterceptor());
    app.enableCors();
    app.setGlobalPrefix('api');
    setupSwagger(app);
    await app.listen(PORT);
    logInfo('Bootstrap', 'Nest server is running', { port: PORT });
  } catch (err) {
    logError('Bootstrap', 'Nest bootstrap failed', err);
    process.exit(1);
  }
}

/* istanbul ignore next */
if (require.main === module) {
  void bootstrap();
}
