export {};

import fs from 'fs';
import path from 'path';
import { Test } from '@nestjs/testing';

function getControllerFiles(): string[] {
  const modulesDir = path.join(process.cwd(), 'src', 'modules');
  return fs
    .readdirSync(modulesDir)
    .map((dir) => path.join(modulesDir, dir, `${dir}.controller.ts`))
    .filter((file) => fs.existsSync(file));
}

function parseMethodMappings(source: string): Array<{ wrapper: string; target: string }> {
  const lines = source.split(/\r?\n/);
  const mappings: Array<{ wrapper: string; target: string }> = [];
  let wrapper: string | null = null;

  for (const line of lines) {
    const wrapperMatch = line.match(/async\s+(\w+)\(/);
    if (wrapperMatch) {
      wrapper = wrapperMatch[1];
      continue;
    }

    const targetMatch = line.match(/return service\.(\w+)\(req, res\);/);
    if (wrapper && targetMatch) {
      mappings.push({ wrapper, target: targetMatch[1] });
      wrapper = null;
    }
  }

  return mappings;
}

describe('Nest Http Controllers', () => {
  const httpControllerFiles = getControllerFiles();

  test.each(httpControllerFiles)('%s delegates every endpoint handler to the logic controller', async (httpFile) => {
    jest.resetModules();

    const source = fs.readFileSync(httpFile, 'utf8');
    const mappings = parseMethodMappings(source);
    expect(mappings.length).toBeGreaterThan(0);

    const serviceFile = httpFile.replace('.controller.ts', '.service.ts');
    const logicControllerMock: Record<string, any> = {};

    for (const mapping of mappings) {
      logicControllerMock[mapping.target] = jest.fn().mockResolvedValue(`handled:${mapping.wrapper}`);
    }

    jest.doMock(serviceFile, () => ({
      __esModule: true,
      default: logicControllerMock,
    }));

    let HttpControllerClass: any;
    jest.isolateModules(() => {
      const loaded = require(httpFile);
      HttpControllerClass = Object.values(loaded).find((value) => typeof value === 'function');
    });

    const testingModule = await Test.createTestingModule({
      controllers: [HttpControllerClass],
    }).compile();

    const controller = testingModule.get(HttpControllerClass);
    const req = { marker: 'req' } as any;
    const res = { marker: 'res' } as any;

    for (const mapping of mappings) {
      await expect(controller[mapping.wrapper](req, res)).resolves.toBe(`handled:${mapping.wrapper}`);
      expect(logicControllerMock[mapping.target]).toHaveBeenCalledWith(req, res);
    }
  });

  test.each(httpControllerFiles)('%s resolves decorator metadata when express exports runtime Request/Response constructors', (httpFile) => {
    jest.resetModules();

    const source = fs.readFileSync(httpFile, 'utf8');
    const mappings = parseMethodMappings(source);
    const serviceFile = httpFile.replace('.controller.ts', '.service.ts');
    const logicControllerMock: Record<string, any> = {};

    for (const mapping of mappings) {
      logicControllerMock[mapping.target] = jest.fn();
    }

    jest.doMock(serviceFile, () => ({
      __esModule: true,
      default: logicControllerMock,
    }));
    jest.doMock('express', () => {
      const actual = jest.requireActual('express');

      return {
        ...actual,
        Request: function MockRequest() {},
        Response: function MockResponse() {},
      };
    });

    let HttpControllerClass: any;
    jest.isolateModules(() => {
      const loaded = require(httpFile);
      HttpControllerClass = Object.values(loaded).find((value) => typeof value === 'function');
    });

    expect(typeof HttpControllerClass).toBe('function');
    expect(() => new HttpControllerClass()).not.toThrow();
  });
});
