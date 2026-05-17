export {};

describe('Order model', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  function mockMainSto() {
    const sto = {
      id: 3,
      INN: '123456',
      OGRNIP: '654321',
      post_index: '101000',
      address: 'Main street',
      name: 'Sto Name',
      contacts: '+7999',
      website: 'example.com',
    };

    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: {
        getRepository: jest.fn(() => ({
          findOneBy: jest.fn().mockResolvedValue(sto),
        })),
      },
    }));
  }

  test('act renders STO data and customer payload into html', async () => {
    mockMainSto();
    const order = require('../../src/modules/order/order-document.service').default;

    const html = await order.act(3, 'BMW', 'Ivan', '+7000', 'repair', 1200, 500, 300);

    expect(html).toContain('Sto Name');
    expect(html).toContain('BMW');
    expect(html).toContain('Ivan');
    expect(html).toContain('repair');
    expect(html).toContain('1200');
    expect(html).toContain('300');
  });

  test('list renders details rows and totals', async () => {
    mockMainSto();
    const order = require('../../src/modules/order/order-document.service').default;

    const html = await order.list(
      3,
      'Audi',
      'Petr',
      '+7555',
      [{ part: 'Door', removalInstallation: 'Yes', repairWork: 10, repairMaterials: 5, paintWork: 2, paintCost: 3, paintMaterials: 1, total: 21 }],
      [{ part: 'Wing', removalInstallation: 'No', repairWork: 4, repairMaterials: 2, paintWork: 1, paintCost: 1, paintMaterials: 1, total: 8 }],
      1,
      21,
      8,
      3,
    );

    expect(html).toContain('Audi');
    expect(html).toContain('Door');
    expect(html).toContain('Wing');
    expect(html).toContain('21');
    expect(html).toContain('8');
    expect(html).toContain('3');
  });

  test('order_outfit aggregates hours, prices and employee rows', async () => {
    mockMainSto();
    const order = require('../../src/modules/order/order-document.service').default;

    const html = await order.order_outfit(
      3,
      'Skoda',
      'Olga',
      '+7444',
      [
        { part: 'Bumper', type_of_work: 'Paint', repair: 1, su: 2, rs: 3, painting_and_polishing: 4 },
        { part: 'Door', type_of_work: 'Repair', repair: 2, su: 1, rs: 0, painting_and_polishing: 1 },
      ],
      { repair: 100, su: 200, rs: 300, painting_and_polishing: 400 },
      [{ name: 'Worker 1', salary: 1500 }],
    );

    expect(html).toContain('Skoda');
    expect(html).toContain('Bumper');
    expect(html).toContain('Door');
    expect(html).toContain('Worker 1');
    expect(html).toContain('1500');
    expect(html).toContain('100');
    expect(html).toContain('400');
  });

  test('act re-throws on database error (catch block)', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: {
        getRepository: jest.fn(() => ({
          findOneBy: jest.fn().mockRejectedValue(new Error('db error')),
        })),
      },
    }));
    const order = require('../../src/modules/order/order-document.service').default;
    await expect(order.act(1, 'BMW', 'Ivan', '+7', 'work', 100, 50, 20)).rejects.toThrow('db error');
  });

  test('list re-throws on database error (catch block)', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: {
        getRepository: jest.fn(() => ({
          findOneBy: jest.fn().mockRejectedValue(new Error('db error')),
        })),
      },
    }));
    const order = require('../../src/modules/order/order-document.service').default;
    await expect(order.list(1, 'Audi', 'Petr', '+7', [], [], 0, 0, 0, 0)).rejects.toThrow('db error');
  });

  test('order_outfit re-throws on database error (catch block)', async () => {
    jest.doMock('../../src/database/main-data-source', () => ({
      mainDataSource: {
        getRepository: jest.fn(() => ({
          findOneBy: jest.fn().mockRejectedValue(new Error('db error')),
        })),
      },
    }));
    const order = require('../../src/modules/order/order-document.service').default;
    await expect(order.order_outfit(1, 'Kia', 'Anna', '+7', [], {}, [])).rejects.toThrow('db error');
  });
});


