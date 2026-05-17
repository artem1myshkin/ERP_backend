export {};

import fs from 'fs';
import path from 'path';
import { MODULE_METADATA } from '@nestjs/common/constants';

describe('Nest Bootstrap And Swagger', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test.skip('app.ts re-exports AppModule (file removed during refactoring)', () => {
    // app.ts was removed as part of architecture refactoring
  });

  test('AppModule imports every feature module', () => {
    const modulesDir = path.join(process.cwd(), 'src', 'modules');
    const featureModuleFiles = fs
      .readdirSync(modulesDir)
      .map((dir) => path.join(modulesDir, dir, `${dir}.module.ts`))
      .filter((file) => fs.existsSync(file));

    const { AppModule } = require('../../src/app.module');
    const imports = Reflect.getMetadata(MODULE_METADATA.IMPORTS, AppModule) || [];

    expect(imports).toHaveLength(featureModuleFiles.length);

    for (const featureModuleFile of featureModuleFiles) {
      const featureModule = require(featureModuleFile).default;
      expect(imports).toContain(featureModule);
    }
  });

  test('setupSwagger configures OpenAPI docs with global prefix support', () => {
    const setup = jest.fn();
    const createDocument = jest.fn(() => ({ openapi: '3.0.0' }));
    const build = jest.fn(() => ({ title: 'ERP API' }));
    const addBearerAuth = jest.fn(() => ({ build }));
    const setVersion = jest.fn(() => ({ addBearerAuth }));
    const setDescription = jest.fn(() => ({ setVersion }));
    const setTitle = jest.fn(() => ({ setDescription }));
    const DocumentBuilder = jest.fn(() => ({ setTitle }));

    jest.doMock('@nestjs/swagger', () => ({
      __esModule: true,
      SwaggerModule: { setup, createDocument },
      DocumentBuilder,
    }));

    let setupSwagger: any;
    jest.isolateModules(() => {
      setupSwagger = require('../../src/swagger').setupSwagger;
    });

    const app = { app: true } as any;
    const document = setupSwagger(app);

    expect(document).toEqual({ openapi: '3.0.0' });
    expect(DocumentBuilder).toHaveBeenCalled();
    expect(setTitle).toHaveBeenCalledWith('ERP API');
    expect(setDescription).toHaveBeenCalledWith('RefreshAuto backend API');
    expect(setVersion).toHaveBeenCalledWith('1.0.0');
    expect(addBearerAuth).toHaveBeenCalled();
    expect(createDocument).toHaveBeenCalledWith(app, { title: 'ERP API' });
    expect(setup).toHaveBeenCalledWith('docs', app, { openapi: '3.0.0' }, {
      useGlobalPrefix: true,
      swaggerOptions: { persistAuthorization: true },
    });
  });

  test('bootstrap initializes data sources, configures logging, swagger and starts Nest app', async () => {
    const initApplicationDataSources = jest.fn().mockResolvedValue(undefined);
    const useLogger = jest.fn();
    const use = jest.fn();
    const useGlobalInterceptors = jest.fn();
    const enableCors = jest.fn();
    const setGlobalPrefix = jest.fn();
    const listen = jest.fn().mockResolvedValue(undefined);
    const app = { useLogger, use, useGlobalInterceptors, enableCors, setGlobalPrefix, listen };
    const create = jest.fn().mockResolvedValue(app);
    const setupSwagger = jest.fn();
    const logInfo = jest.fn();
    const logError = jest.fn();
    const appLogger = { log: jest.fn() };
    const requestLoggingMiddleware = jest.fn();
    class HttpLoggingInterceptor {}

    jest.doMock('../../src/database/init-data-sources', () => ({
      initApplicationDataSources,
    }));
    jest.doMock('@nestjs/core', () => ({
      NestFactory: { create },
    }));
    jest.doMock('../../src/swagger', () => ({
      setupSwagger,
    }));
    jest.doMock('../../src/app.module', () => ({
      AppModule: class AppModule {},
    }));
    jest.doMock('../../src/common/logging/app-logger', () => ({
      appLogger,
      logInfo,
      logError,
    }));
    jest.doMock('../../src/common/logging/request-logging.middleware', () => ({
      requestLoggingMiddleware,
    }));
    jest.doMock('../../src/common/logging/http-logging.interceptor', () => ({
      HttpLoggingInterceptor,
    }));

    let bootstrap: any;
    jest.isolateModules(() => {
      bootstrap = require('../../src/main').bootstrap;
    });

    await bootstrap();

    expect(initApplicationDataSources).toHaveBeenCalled();
    expect(create).toHaveBeenCalled();
    expect(useLogger).toHaveBeenCalledWith(appLogger);
    expect(use).toHaveBeenCalledWith(requestLoggingMiddleware);
    expect(useGlobalInterceptors).toHaveBeenCalledWith(expect.any(HttpLoggingInterceptor));
    expect(enableCors).toHaveBeenCalled();
    expect(setGlobalPrefix).toHaveBeenCalledWith('api');
    expect(setupSwagger).toHaveBeenCalledWith(app);
    expect(listen).toHaveBeenCalledWith(5080);
    expect(logInfo).toHaveBeenCalledWith('Bootstrap', 'Nest server is running', { port: 5080 });
    expect(logError).not.toHaveBeenCalled();
  });

  test('bootstrap logs and exits when startup fails', async () => {
    const initApplicationDataSources = jest.fn().mockRejectedValue(new Error('db down'));
    const logError = jest.fn();
    const exitSpy = jest.spyOn(process, 'exit').mockImplementation(((code?: number) => {
      throw new Error(`exit:${code}`);
    }) as any);

    jest.doMock('../../src/database/init-data-sources', () => ({
      initApplicationDataSources,
    }));
    jest.doMock('@nestjs/core', () => ({
      NestFactory: { create: jest.fn() },
    }));
    jest.doMock('../../src/swagger', () => ({
      setupSwagger: jest.fn(),
    }));
    jest.doMock('../../src/app.module', () => ({
      AppModule: class AppModule {},
    }));
    jest.doMock('../../src/common/logging/app-logger', () => ({
      appLogger: { log: jest.fn() },
      logInfo: jest.fn(),
      logError,
    }));
    jest.doMock('../../src/common/logging/request-logging.middleware', () => ({
      requestLoggingMiddleware: jest.fn(),
    }));
    jest.doMock('../../src/common/logging/http-logging.interceptor', () => ({
      HttpLoggingInterceptor: class HttpLoggingInterceptor {},
    }));

    let bootstrap: any;
    jest.isolateModules(() => {
      bootstrap = require('../../src/main').bootstrap;
    });

    await expect(bootstrap()).rejects.toThrow('exit:1');
    expect(logError).toHaveBeenCalledWith('Bootstrap', 'Nest bootstrap failed', expect.any(Error));

    exitSpy.mockRestore();
  });
});
