export {};

import fs from 'fs';
import path from 'path';
import { MODULE_METADATA } from '@nestjs/common/constants';

function getModuleFiles(): string[] {
  const modulesDir = path.join(process.cwd(), 'src', 'modules');
  return fs
    .readdirSync(modulesDir)
    .map((dir) => path.join(modulesDir, dir, `${dir}.module.ts`))
    .filter((file) => fs.existsSync(file));
}

describe('Nest Modules', () => {
  const moduleFiles = getModuleFiles();
  const roleMiddlewarePath = path.join(process.cwd(), 'src', 'common', 'middleware', 'role.middleware.ts');
  const updateMiddlewarePath = path.join(process.cwd(), 'src', 'common', 'middleware', 'update.middleware.ts');

  test.each(moduleFiles)('%s exposes its Nest controller and middleware wiring', (moduleFile) => {
    jest.resetModules();

    const roleMiddleware = jest.fn((roles) => ({ kind: 'role', roles }));
    const updateMiddleware = jest.fn((table) => ({ kind: 'update', table }));

    jest.doMock(roleMiddlewarePath, () => ({
      __esModule: true,
      default: roleMiddleware,
    }));
    jest.doMock(updateMiddlewarePath, () => ({
      __esModule: true,
      default: updateMiddleware,
    }));

    let ModuleClass: any;
    let HttpControllerClass: any;

    jest.isolateModules(() => {
      const loadedModule = require(moduleFile);
      ModuleClass = loadedModule.default || Object.values(loadedModule).find((value) => typeof value === 'function' && /Module$/.test((value as any).name));

      const controllerFile = moduleFile.replace('.module.ts', '.controller.ts');
      const loadedController = require(controllerFile);
      HttpControllerClass = Object.values(loadedController).find((value) => typeof value === 'function');
    });

    const controllers = Reflect.getMetadata(MODULE_METADATA.CONTROLLERS, ModuleClass) || [];
    expect(controllers).toContain(HttpControllerClass);

    const instance = new ModuleClass();
    if (typeof instance.configure === 'function') {
      const forRoutes = jest.fn();
      const consumer = {
        apply: jest.fn(() => ({ forRoutes })),
      };

      instance.configure(consumer as any);

      expect(consumer.apply).toHaveBeenCalled();
      expect(forRoutes).toHaveBeenCalled();
    }
  });
});
