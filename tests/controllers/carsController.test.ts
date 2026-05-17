export {};

function createResponse(): any {
  return {
    status: jest.fn(function status() {
      return this;
    }),
    json: jest.fn(function json(payload) {
      return payload;
    }),
  };
}

describe('carsController', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('getAll returns latest cars from tenant datasource', async () => {
    const repo = {
      find: jest.fn().mockResolvedValue([{ id: 1, version: 1, is_deleted: false }]),
    };
    const getTenantDS = jest.fn(() => ({
      getRepository: jest.fn(() => repo),
    }));
    const getRequestStoId = jest.fn(() => 3);

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS,
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId,
      getRequestUserId: jest.fn(),
    }));

    const controller = require('../../src/modules/cars/cars.service.ts').default;
    const res = createResponse();

    await controller.getAll({}, res);

    expect(getRequestStoId).toHaveBeenCalled();
    expect(getTenantDS).toHaveBeenCalledWith(3);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, version: 1, is_deleted: false }]);
  });

  test('create stores a new car with request user id', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const repo = {
      save,
      find: jest.fn(),
    };
    const getTenantDS = jest.fn(() => ({
      getRepository: jest.fn(() => repo),
    }));
    const getRequestStoId = jest.fn(() => 3);
    const getRequestUserId = jest.fn(() => 17);
    const nextId = jest.fn().mockResolvedValue(25);

    jest.doMock('../../src/database/main-data-source', () => ({
      getTenantDS,
    }));
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId,
      getRequestUserId,
    }));
    jest.doMock('../../src/database/version-helpers', () => {
      const actual = jest.requireActual('../../src/database/version-helpers');
      return {
        ...actual,
        nextId,
      };
    });

    const controller = require('../../src/modules/cars/cars.service.ts').default;
    const res = createResponse();

    await controller.create({
      body: {
        name: 'Car',
        in_plan: '2026-04-01',
        in_fact: null,
        out_plan: null,
        out_fact: null,
      },
    }, res);

    expect(getRequestStoId).toHaveBeenCalled();
    expect(getRequestUserId).toHaveBeenCalled();
    expect(nextId).toHaveBeenCalledWith(repo, 3);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({
      id: 25,
      version: 1,
      user_login: '17',
      name: 'Car',
      is_deleted: false,
    }));
    expect(res.json).toHaveBeenCalledWith({ message: 'РњР°С€РёРЅР° СЃРѕР·РґР°РЅР°' });
  });
});






