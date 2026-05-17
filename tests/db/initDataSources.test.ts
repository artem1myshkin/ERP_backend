export {};

describe('initApplicationDataSources', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('initializes main datasource', async () => {
    const initMainDataSource = jest.fn(async () => undefined);

    jest.doMock('../../src/database/main-data-source', () => ({
      initMainDataSource,
    }));

    const { initApplicationDataSources } = require('../../src/database/init-data-sources');
    await initApplicationDataSources();

    expect(initMainDataSource).toHaveBeenCalledTimes(1);
  });
});



