import Order from './order-document.service';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { Request, Response } from 'express';
import { logError } from '../../common/logging/app-logger';


class OrderController {
  async act(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { car, car_owner, car_owner_contact, work_performed, cost_of_work_and_spare_parts, cost_of_spare_parts_from_the_customer, an_advance_payment_has_been_made } = req.body;
      const ans = await Order.act(sto_id, car, car_owner, car_owner_contact, work_performed, cost_of_work_and_spare_parts, cost_of_spare_parts_from_the_customer, an_advance_payment_has_been_made);
      res.setHeader('Content-Type', 'text/html');
      return res.send(ans);
    } catch (err) {
      logError('OrderController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р°РєС‚Р°:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р°РєС‚Р°' });
    }
  }

  async list(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { car, car_owner, car_owner_contact, details, details_worker, details_length, total_works, total_details, total_discount } = req.body;
      const ans = await Order.list(sto_id, car, car_owner, car_owner_contact, details, details_worker, details_length, total_works, total_details, total_discount);
      res.setHeader('Content-Type', 'text/html');
      return res.send(ans);
    } catch (err) {
      logError('OrderController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р»РёСЃС‚Р°:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р»РёСЃС‚Р°' });
    }
  }

  async order_outfit(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { car, car_owner, car_owner_contact, details, prices, employees } = req.body;
      const ans = await Order.order_outfit(sto_id, car, car_owner, car_owner_contact, details, prices, employees);
      res.setHeader('Content-Type', 'text/html');
      return res.send(ans);
    } catch (err) {
      logError('OrderController', 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р·Р°РєР°Р·-РЅР°СЂСЏРґР°:', err);
      return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё СЃРѕР·РґР°РЅРёРё Р·Р°РєР°Р·-РЅР°СЂСЏРґР°' });
    }
  }
}

export default new OrderController();



