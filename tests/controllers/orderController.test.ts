export {};

function createRes(): any {
  return {
    status: jest.fn(function () { return this; }),
    json: jest.fn(function (p) { return p; }),
    send: jest.fn(function (p) { return p; }),
    setHeader: jest.fn(),
  };
}

describe('OrderController', () => {
  beforeEach(() => jest.resetModules());

  function mockCtx(stoId = 1) {
    jest.doMock('../../src/common/middleware/request-context', () => ({
      getRequestStoId: jest.fn(() => stoId),
      getRequestUserId: jest.fn(() => 1),
    }));
  }

  function mockOrder(methods: Partial<Record<'act' | 'list' | 'order_outfit', jest.Mock>>) {
    jest.doMock('../../src/modules/order/order-document.service', () => ({
      __esModule: true,
      default: {
        act: methods.act ?? jest.fn().mockResolvedValue('<html>act</html>'),
        list: methods.list ?? jest.fn().mockResolvedValue('<html>list</html>'),
        order_outfit: methods.order_outfit ?? jest.fn().mockResolvedValue('<html>outfit</html>'),
      },
    }));
  }

  function load() { return require('../../src/modules/order/order.service.ts').default; }

  // в”Ђв”Ђ act в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('act generates acceptance act and sends html', async () => {
    mockCtx();
    mockOrder({ act: jest.fn().mockResolvedValue('<html>act content</html>') });
    const res = createRes();
    await load().act({
      body: { car: { id: 1 }, car_owner: 'Owner', car_owner_contact: '+7', work_performed: 'Р РµРјРѕРЅС‚', cost_of_work_and_spare_parts: 5000, cost_of_spare_parts_from_the_customer: 1000, an_advance_payment_has_been_made: 2000 },
    }, res);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/html');
    expect(res.send).toHaveBeenCalledWith('<html>act content</html>');
  });

  test('act returns 500 on error', async () => {
    mockCtx();
    mockOrder({ act: jest.fn().mockRejectedValue(new Error('act failed')) });
    const res = createRes();
    await load().act({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р°РєС‚Р°' });
  });

  // в”Ђв”Ђ list в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('list generates parts list and sends html', async () => {
    mockCtx();
    mockOrder({ list: jest.fn().mockResolvedValue('<html>list content</html>') });
    const res = createRes();
    await load().list({
      body: { car: { id: 1 }, car_owner: 'Owner', car_owner_contact: '+7', details: [], details_worker: [], details_length: 0, total_works: 0, total_details: 0, total_discount: 0 },
    }, res);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/html');
    expect(res.send).toHaveBeenCalledWith('<html>list content</html>');
  });

  test('list returns 500 on error', async () => {
    mockCtx();
    mockOrder({ list: jest.fn().mockRejectedValue(new Error('list failed')) });
    const res = createRes();
    await load().list({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р»РёСЃС‚Р°' });
  });

  // в”Ђв”Ђ order_outfit в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  test('order_outfit generates order document and sends html', async () => {
    mockCtx();
    mockOrder({ order_outfit: jest.fn().mockResolvedValue('<html>outfit content</html>') });
    const res = createRes();
    await load().order_outfit({
      body: { car: { id: 1 }, car_owner: 'Owner', car_owner_contact: '+7', details: [], prices: [], employees: [] },
    }, res);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'text/html');
    expect(res.send).toHaveBeenCalledWith('<html>outfit content</html>');
  });

  test('order_outfit returns 500 on error', async () => {
    mockCtx();
    mockOrder({ order_outfit: jest.fn().mockRejectedValue(new Error('outfit failed')) });
    const res = createRes();
    await load().order_outfit({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р·Р°РєР°Р·-РЅР°СЂСЏРґР°' });
  });
});

