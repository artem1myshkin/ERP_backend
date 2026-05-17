import { Request, Response } from 'express';
import _ from 'lodash';
import dayjs from 'dayjs';
import { DataSource } from 'typeorm';
import { getTenantDS } from '../../database/main-data-source';
import { getRequestStoId, getRequestUserId } from '../../common/middleware/request-context';
import { mainDataSource } from '../../database/main-data-source';
import { CarEntity } from '../../database/entities/Car.entity';
import { DetailEntity } from '../../database/entities/Detail.entity';
import { SalaryEntity } from '../../database/entities/Salary.entity';
import { SalaryCarEntity } from '../../database/entities/SalaryCar.entity';
import { CostEntity } from '../../database/entities/Cost.entity';
import { CarCostEntity } from '../../database/entities/CarCost.entity';
import { ReceivedEntity } from '../../database/entities/Received.entity';
import { ScheduleEntity } from '../../database/entities/Schedule.entity';
import { WorkDetailEntity } from '../../database/entities/WorkDetail.entity';
import { EmployeeEntity } from '../../database/entities/Employee.entity';
import { CashTransactionEntity } from '../../database/entities/CashTransaction.entity';
import { UserEntity } from '../../database/entities/User.entity';
import { latestFromArray } from '../../database/version-helpers';
import { logError } from '../../common/logging/app-logger';

function sameDay(a: any, b: any): boolean {
  const d1 = new Date(a); d1.setHours(0,0,0,0);
  const d2 = new Date(b); d2.setHours(0,0,0,0);
  return d1.getTime() === d2.getTime();
}

const POSITION_DIRECTOR = 'Директор';
const POSITION_FOREMAN = 'Начальник цеха';
const WORKER_POSITIONS = ['Маляр', 'Кузовщик', 'Механик', 'Слесарь', 'Рихтовщик'];
const SALARY_TYPE_MATERIALS = 'Материалы';
const COST_CATEGORY_PAINT = 'Краска';
const COST_CATEGORY_CONSUMABLES = 'Расходники';
const COST_CATEGORY_RETURNS = 'Прямые возвраты';
const COST_CATEGORY_MARKETING = 'Маркетинг';
const COST_CATEGORY_RENT = 'Аренда';
const COST_CATEGORY_TAXES = 'Налог';
const COST_CATEGORY_MAINTENANCE = 'Ремонт и оборудование';
const PAY_TYPE_CASH = 'нал';
const PAY_TYPE_DEBT = 'долг';
const DETAIL_STATUS_NOT_REQUIRED = 'Не требуется';
const DETAIL_STATUS_NEEDS_SOMETHING = 'Надо что-то?!';
const DETAIL_STATUS_NEEDS_ORDER = 'Надо заказать!';
const DETAIL_STATUS_ALL_ARRIVED = 'Все приехало';
const DETAIL_STATUS_DELAYED = 'Опаздывают';
const DETAIL_STATUS_ARRIVE_PREFIX = 'Приедут ';

async function getCars(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(CarEntity).find({ where: { sto_id } })); }
async function getCarsOut(ds: DataSource, sto_id: number) { return (await getCars(ds, sto_id)).filter((c) => c.out_fact); }
async function getCarsIn(ds: DataSource, sto_id: number) { return (await getCars(ds, sto_id)).filter((c) => c.in_fact && !c.out_fact); }
async function getDetails(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(DetailEntity).find({ where: { sto_id } })); }
async function getSalaryCars(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(SalaryCarEntity).find({ where: { sto_id } })); }
async function getSalary(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(SalaryEntity).find({ where: { sto_id } })); }
async function getCosts(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(CostEntity).find({ where: { sto_id } })); }
async function getCarCosts(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(CarCostEntity).find({ where: { sto_id } })); }
async function getReceived(ds: DataSource, sto_id: number) { return latestFromArray(await ds.getRepository(ReceivedEntity).find({ where: { sto_id } })); }
async function getSchedule(ds: DataSource, sto_id: number) { return _.sortBy(await ds.getRepository(ScheduleEntity).find({ where: { sto_id } }), ['work_date']); }
async function getEmployees(ds: DataSource, sto_id: number) { return (await ds.getRepository(EmployeeEntity).find({ where: { sto_id } })).filter((e) => !e.termination_date); }
async function getWorkers(ds: DataSource, sto_id: number) { return (await getEmployees(ds, sto_id)).filter((e) => WORKER_POSITIONS.includes(e.position)); }

async function getSalaryCarsByCarOut(ds: DataSource, sto_id: number) {
  const salary = await getSalaryCars(ds, sto_id);
  const ids = (await getCarsOut(ds, sto_id)).map((c) => c.id);
  return salary.filter((s) => ids.includes(s.car_id));
}

async function getDetailsByCarId(ds: DataSource, sto_id: number, car_id: number) {
  return (await getDetails(ds, sto_id)).filter((d) => d.car_id === car_id);
}

async function totalClientCost(ds: DataSource, sto_id: number, car_id: number) {
  return (await getDetailsByCarId(ds, sto_id, car_id)).reduce((s, d) => s + (parseFloat(d.cost_client as any) || 0), 0);
}
async function totalDetailCost(ds: DataSource, sto_id: number, car_id: number) {
  return (await getDetailsByCarId(ds, sto_id, car_id)).reduce((s, d) => s + (parseFloat(d.price as any) || 0), 0);
}
async function materialsCost(ds: DataSource, sto_id: number, car_id: number) {
  return (await getSalaryCars(ds, sto_id)).filter((s) => s.car_id === car_id && s.salary_type === SALARY_TYPE_MATERIALS).reduce((s, r) => s + (parseFloat(r.earned as any) || 0), 0);
}
async function paintCost(ds: DataSource, sto_id: number, car_id: number) {
  return (await getCarCosts(ds, sto_id)).filter((c) => c.car_id === car_id && c.category === COST_CATEGORY_PAINT).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0);
}
async function totalCarSalary(ds: DataSource, sto_id: number, car_id: number) {
  return (await getSalaryCarsByCarOut(ds, sto_id)).filter((s) => s.car_id === car_id).reduce((s, r) => s + (parseFloat(r.earned as any) || 0), 0);
}
async function totalCarCostAlt(ds: DataSource, sto_id: number, car_id: number) {
  const cc = (await getCarCosts(ds, sto_id)).filter((c) => c.car_id === car_id && c.category !== COST_CATEGORY_PAINT).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0);
  return cc + (await totalDetailCost(ds, sto_id, car_id));
}
async function getCarIncome(ds: DataSource, sto_id: number, date: Date) {
  const cars = await getCars(ds, sto_id);
  const prepayment = cars.filter((c) => c.in_fact && new Date(c.in_fact) <= date).reduce((s, c) => s + (parseFloat(c.prepayment as any) || 0), 0);
  const income = cars.filter((c) => c.out_fact && new Date(c.out_fact) <= date && c.pay_type !== PAY_TYPE_DEBT).reduce((s, c) => s + (parseFloat(c.price as any) || 0), 0);
  return income + prepayment;
}
async function getCarHours(ds: DataSource, sto_id: number, car_id: number) {
  const workers = await getWorkers(ds, sto_id);
  const schedule = await getSchedule(ds, sto_id);
  return workers.reduce((sum, emp) => {
    return sum + schedule.filter((s) => s.employee_id === emp.id).reduce((s2, item) => {
      return s2 + [1,2,3,4,5,6,7,8].filter((h) => (item as any)[`work_hour_${h}`] === car_id).length;
    }, 0);
  }, 0);
}
async function getNormHours(ds: DataSource, sto_id: number, car_id: number) {
  const wd = latestFromArray(await ds.getRepository(WorkDetailEntity).find({ where: { sto_id } }));
  const filtered = wd.filter((w) => w.car_id === car_id);
  return filtered.reduce((s, w) => s + (w.repair_hours || 0) + (w.installation_hours || 0) + (w.RS_hours || 0) + (w.paint_hours || 0), 0);
}
async function getCarOutP(ds: DataSource, sto_id: number, car_id: number): Promise<string | null> {
  const schedule = await getSchedule(ds, sto_id);
  for (let i = schedule.length - 1; i >= 0; i--) {
    const e = schedule[i];
    if ([1,2,3,4,5,6,7,8].some((h) => (e as any)[`work_hour_${h}`] === car_id)) {
      return new Date(e.work_date).toLocaleDateString('ru-RU');
    }
  }
  return null;
}
async function getDetailStatus(ds: DataSource, sto_id: number, car_id: number) {
  const details = await getDetailsByCarId(ds, sto_id, car_id);
  const cars = await getCars(ds, sto_id);
  const car = cars.find((c) => c.id === car_id);
  if (!car) return '';
  const now = new Date();
  if (car.out_fact) return '';
  if (car.detail === false && details.length === 0) return DETAIL_STATUS_NOT_REQUIRED;
  if (details.length === 0) return DETAIL_STATUS_NEEDS_SOMETHING;
  if (details.some((d) => !d.in_p)) return DETAIL_STATUS_NEEDS_ORDER;
  if (details.every((d) => d.in_f)) return DETAIL_STATUS_ALL_ARRIVED;
  if (details.some((d) => !d.in_f && new Date(d.in_p!) < now)) return DETAIL_STATUS_DELAYED;
  const latest = _.orderBy(details, ['in_p'], ['desc'])[0];
  return `${DETAIL_STATUS_ARRIVE_PREFIX}${new Date(latest.in_p!).toLocaleDateString('ru-RU')}`;
}

// в”Ђв”Ђв”Ђ РљРѕРЅС‚СЂРѕР»Р»РµСЂ в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

class SummaryController {
  async getJoinedSalary(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const [received, salary, salaryCars, cars, employees] = await Promise.all([
        getReceived(ds, sto_id), getSalary(ds, sto_id), getSalaryCarsByCarOut(ds, sto_id), getCars(ds, sto_id), getEmployees(ds, sto_id),
      ]);
      const result = salaryCars.map((s) => ({
        ...s,
        received: null, received_type: null,
        full_name: employees.find((e) => e.id === s.employee_id)?.full_name,
        car_name: cars.find((c) => c.id === s.car_id)?.name ?? null,
        table_type: 'salary_cars',
      }));
      const receivedMapped = received.map((r) => ({
        id: r.id, version: r.version, salary_type: r.info, salary_date: r.date,
        employee_id: r.employee_id, earned: null, received_type: r.type, amount: r.amount,
        full_name: employees.find((e) => e.id === r.employee_id)?.full_name,
        car_id: null, car_name: null, table_type: 'received',
      }));
      const salaryMapped = salary.map((s) => ({
        ...s, full_name: employees.find((e) => e.id === s.employee_id)?.full_name,
        car_name: null, received: null, received_type: null, car_id: null, table_type: 'salary',
      }));
      return res.json(_.sortBy([...salaryMapped, ...result, ...receivedMapped], 'salary_date'));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЃРІРѕРґРЅРѕР№ Р·Р°СЂРїР»Р°С‚С‹' }); }
  }

  async getTotal(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const employees = await getEmployees(ds, sto_id);
      const result = await Promise.all(employees.map(async (emp) => {
        const TotalSalary =
          (await getSalary(ds, sto_id)).filter((s) => s.employee_id === emp.id).reduce((s, r) => s + (parseFloat(r.earned as any) || 0), 0) +
          (await getSalaryCarsByCarOut(ds, sto_id)).filter((s) => s.employee_id === emp.id).reduce((s, r) => s + (parseFloat(r.earned as any) || 0), 0);
        const totalReceived = (await getReceived(ds, sto_id)).filter((r) => r.employee_id === emp.id).reduce((s, r) => s + (parseFloat(r.amount as any) || 0), 0);
        return { name: emp.full_name, totalSalary: TotalSalary, totalReceived, dif: TotalSalary - totalReceived };
      }));
      return res.json(result);
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РёС‚РѕРіРѕРІ' }); }
  }

  async getJoinedCosts(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const costs = await getCosts(ds, sto_id);
      return res.json(_.sortBy(costs.map((c) => ({ ...c, car_id: null, car_name: null, table_type: 'costs' })), 'timestamp'));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЂР°СЃС…РѕРґРѕРІ' }); }
  }

  async getCashByDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const _date = new Date(req.query.date as string);
      const [received, costs, carCosts, details, cars, carsIn] = await Promise.all([
        getReceived(ds, sto_id).then((r) => r.filter((x) => x.date && sameDay(x.date, _date))),
        getCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && sameDay(x.payment_date, _date))),
        getCarCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && sameDay(x.payment_date, _date))),
        getDetails(ds, sto_id).then((d) => d.filter((x) => x.p_date && sameDay(x.p_date, _date))),
        getCars(ds, sto_id).then((c) => c.filter((x) => x.out_fact && sameDay(x.out_fact, _date))),
        getCars(ds, sto_id).then((c) => c.filter((x) => x.in_fact && sameDay(x.in_fact, _date))),
      ]);
      const allCars = await getCars(ds, sto_id);
      const employees = await getEmployees(ds, sto_id);
      const cash = cars.reduce((s, c) => s + (parseFloat(c.price as any) || 0), 0) + carsIn.reduce((s, c) => s + (parseFloat(c.prepayment as any) || 0), 0);
      const costsMapped = costs.map((c) => ({ category: c.expense_type, sub_category: c.category, cost: c.cost || 0, date: c.payment_date, car_name: null, car_id: null }));
      const carCostsMapped = await Promise.all(carCosts.map(async (c) => {
        const car = allCars.find((x) => x.id === c.car_id);
        return { category: c.expense_type, sub_category: c.category, cost: c.cost || 0, date: c.payment_date, car_id: car?.id ?? null, car_name: car?.name ?? null };
      }));
      const receivedMapped = received.map((r) => ({ date: r.date, employee: employees.find((e) => e.id === r.employee_id)?.full_name, amount: r.amount || 0 }));
      const detailsMapped = await Promise.all(details.map(async (d) => {
        const car = allCars.find((x) => x.id === d.car_id);
        return { detail_name: d.name, cost: d.price || 0, date: d.p_date, car_id: car?.id ?? null, car_name: car?.name ?? null };
      }));
      let result = _.sortBy([...carCostsMapped, ...costsMapped], 'timestamp');
      const allCarsDate = [...cars, ...carsIn];
      const maxLen = Math.max(result.length, receivedMapped.length, detailsMapped.length, allCarsDate.length);
      const data: any[] = [];
      for (let i = 0; i < maxLen; i++) {
        data.push({
          date: _date,
          cost_category: result[i]?.category ?? null, cost_sub_category: result[i]?.sub_category ?? null,
          cost_cost: result[i]?.cost ?? null, carCost_car_id: result[i]?.car_id ?? null, carCost_car_name: result[i]?.car_name ?? null,
          received_employee: receivedMapped[i]?.employee ?? null, received_amount: receivedMapped[i]?.amount ?? null,
          detail_name: detailsMapped[i]?.detail_name ?? null, detail_cost: detailsMapped[i]?.cost ?? null,
          detail_car_id: detailsMapped[i]?.car_id ?? null, detail_car_name: detailsMapped[i]?.car_name ?? null,
          car_name: allCarsDate[i]?.name ?? null,
          car_income: allCarsDate[i] && sameDay(allCarsDate[i].out_fact!, _date) ? allCarsDate[i].price : null,
          car_income_prepayment: allCarsDate[i] && sameDay(allCarsDate[i].in_fact!, _date) ? allCarsDate[i].prepayment : null,
          type: 1,
        });
      }
      const [costsSum, carCostsSum, receivedSum, detailSum, totalIncome] = await Promise.all([
        getCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && sameDay(x.payment_date, _date)).reduce((s, x) => s + (parseFloat(x.cost as any) || 0), 0)),
        getCarCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && sameDay(x.payment_date, _date)).reduce((s, x) => s + (parseFloat(x.cost as any) || 0), 0)),
        getReceived(ds, sto_id).then((r) => r.filter((x) => x.date && sameDay(x.date, _date)).reduce((s, x) => s + (parseFloat(x.amount as any) || 0), 0)),
        getDetails(ds, sto_id).then((d) => d.filter((x) => x.p_date && sameDay(x.p_date, _date)).reduce((s, x) => s + (parseFloat(x.price as any) || 0), 0)),
        getCarIncome(ds, sto_id, _date),
      ]);
      const totalCash = [
        getCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && new Date(x.payment_date) <= _date).reduce((s, x) => s + (parseFloat(x.cost as any) || 0), 0)),
        getCarCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && new Date(x.payment_date) <= _date).reduce((s, x) => s + (parseFloat(x.cost as any) || 0), 0)),
        getDetails(ds, sto_id).then((d) => d.filter((x) => x.p_date && new Date(x.p_date) <= _date).reduce((s, x) => s + (parseFloat(x.price as any) || 0), 0)),
        getReceived(ds, sto_id).then((r) => r.filter((x) => x.date && new Date(x.date as any) <= _date).reduce((s, x) => s + (parseFloat(x.amount as any) || 0), 0)),
      ];
      const totalCashSum = (await Promise.all(totalCash)).reduce((a, b) => a + b, 0);
      data.push({ date: _date, cost_category: null, cost_sub_category: costsSum + carCostsSum, cost_cost: detailSum, carCost_car_id: receivedSum, carCost_car_name: totalIncome - totalCashSum, received_employee: cash, received_amount: null, detail_name: null, detail_cost: null, detail_car_id: null, detail_car_name: null, car_name: null, car_income: null, car_income_prepayment: null, type: 2 });
      return res.json(data);
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РєР°СЃСЃС‹ РїРѕ РґР°С‚Рµ' }); }
  }

  async getList(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const cars = await getCars(ds, sto_id);
      const result = await Promise.all(cars.map(async (car) => {
        const [clientDetail, materials, costs, paint, employeeSalary, normHours, carHours, outP, detailStatus, status] = await Promise.all([
          totalClientCost(ds, sto_id, car.id), materialsCost(ds, sto_id, car.id), totalCarCostAlt(ds, sto_id, car.id),
          paintCost(ds, sto_id, car.id), totalCarSalary(ds, sto_id, car.id), getNormHours(ds, sto_id, car.id),
          getCarHours(ds, sto_id, car.id), getCarOutP(ds, sto_id, car.id), (async () => (await getDetailsByCarId(ds, sto_id, car.id)).length === 0 ? 1 : 0)(),
          getDetailStatus(ds, sto_id, car.id),
        ]);
        let dbr: number | null = null, profit: number | null = null, detailProfit: number | null = null, employeePay: number | null = null;
        if (car.out_fact) {
          dbr = car.price! + clientDetail - materials - costs - employeeSalary - (car.paint || 0);
          profit = Math.floor((dbr * 100) / (car.price! + clientDetail));
          employeePay = dbr ? Math.floor((100 * employeeSalary) / dbr) : null;
          if (clientDetail !== 0) detailProfit = (car.price! - materials - costs - employeeSalary) / car.price!;
        }
        return {
          ...car,
          out_plan: car.out_plan,
          clientDetail,
          full_name: `${car.client_name || ''}  ${car.contacts || ''}`,
          full_in: `${car.in_plan ? new Date(car.in_plan).toLocaleDateString('ru-RU') : ''} ${car.in_fact ? new Date(car.in_fact).toLocaleDateString('ru-RU') : ''}`,
          full_out: `${normHours === carHours && outP ? outP : ''} ${car.out_fact ? new Date(car.out_fact).toLocaleDateString('ru-RU') : ''}`,
          details: clientDetail, costs, materials, status, employeeSalary,
          dbr, employeePay, profit, detailStatus,
        };
      }));
      return res.json(result);
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЃРїРёСЃРєР°' }); }
  }

  async getCash(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const cars = await getCars(ds, sto_id);
      return res.json(cars.filter((c) => (c.out_fact || c.prepayment) && c.pay_type === PAY_TYPE_DEBT));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getTotalCash(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const currentDate = new Date();
      const [cars, received, cashTransactions, costs, carCosts, details, allDetails] = await Promise.all([
        getCars(ds, sto_id), getReceived(ds, sto_id), ds.getRepository(CashTransactionEntity).find({ where: { sto_id } }),
        getCosts(ds, sto_id), getCarCosts(ds, sto_id), getDetails(ds, sto_id), getDetails(ds, sto_id),
      ]);
      const totalIncome = await getCarIncome(ds, sto_id, currentDate);
      const totalCash = cars.filter((c) => c.pay_type === PAY_TYPE_CASH).reduce((s, c) => s + (parseFloat(c.price as any) || 0), 0)
        + cars.filter((c) => c.prepayment_paytipe === PAY_TYPE_CASH).reduce((s, c) => s + (parseFloat(c.prepayment as any) || 0), 0);
      const totalReceived = received.reduce((s, r) => s + (parseFloat(r.amount as any) || 0), 0);
      const cashCostsSum = [...carCosts, ...costs].filter((c) => c.expense_type === PAY_TYPE_CASH).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0);
      const totalCashReceived = received.filter((r) => r.type === PAY_TYPE_CASH).reduce((s, r) => s + (parseFloat(r.amount as any) || 0), 0);
      const totalDetailsSum = allDetails.reduce((s, d) => s + (parseFloat(d.price as any) || 0), 0);
      const totalCostsSum = costs.reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0) + carCosts.reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0);
      const debtSum = cars.filter((c) => (c.out_fact || c.prepayment) && c.pay_type === 'РґРѕР»Рі').reduce((s, c) => s + (parseFloat(c.price as any) || 0), 0);
      const totalWithdrawals = cashTransactions.reduce((s, t) => s + (parseFloat(t.withdrawal as any) || 0), 0);
      return res.json({
        totalIncome: totalIncome || 0, totalSalary: totalReceived || 0, totalDetails: totalDetailsSum || 0,
        totalCosts: totalCostsSum || 0, safe: (totalCash - totalCashReceived - cashCostsSum - totalWithdrawals) || 0, totalCarDebt: debtSum || 0,
      });
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё РёС‚РѕРіРѕРІ РєР°СЃСЃС‹' }); }
  }

  async getValue(req: Request, res: Response): Promise<Response> {
    const { price, salary, details, elem } = req.query;
    const costs = parseFloat(salary as string) + parseFloat(details as string) + parseFloat(elem as string) * 3000;
    const income = parseFloat(price as string) - costs;
    return res.json({ costs, income, rent: income / parseFloat(price as string), coef: income / parseFloat(salary as string) });
  }

  async getDetails(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const details = await getDetails(ds, sto_id);
      const cars = await getCars(ds, sto_id);
      return res.json(details.map((d) => ({ ...d, car_name: cars.find((c) => c.id === d.car_id)?.name ?? null })));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getDetailsPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const { pageParam, size } = req.query;
      const details = await getDetails(ds, sto_id);
      const cars = await getCars(ds, sto_id);
      const paginated = details.slice(Number(pageParam) - Number(size), Number(pageParam));
      return res.json(paginated.map((d) => ({ ...d, car_name: cars.find((c) => c.id === d.car_id)?.name ?? null })));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getScedule(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const date = req.query.date as string;
      const [allEmployees, schedule, cars] = await Promise.all([
        getEmployees(ds, sto_id).then((e) => e.filter((x) => ![POSITION_DIRECTOR, POSITION_FOREMAN].includes(x.position))),
        getSchedule(ds, sto_id),
        getCars(ds, sto_id),
      ]);
      const filterDate = new Date(date);
      const scheduleForDate = schedule.filter((s) => {
        const d = new Date(s.work_date);
        return d.getFullYear() === filterDate.getFullYear() && d.getMonth() === filterDate.getMonth() && d.getDate() === filterDate.getDate();
      });
      const scheduleMap: Record<number, any> = {};
      scheduleForDate.forEach((s) => { scheduleMap[s.employee_id] = s; });
      const result = await Promise.all(allEmployees.map(async (emp) => {
        const work = scheduleMap[emp.id];
        if (work) {
          const workHours = [1,2,3,4,5,6,7,8].map((h) => {
            const carId = work[`work_hour_${h}`];
            if (!carId) return null;
            const car = cars.find((c) => c.id === carId);
            return car ? `${car.id} ${car.name || ''}` : null;
          });
          return { id: work.id, employee_id: work.employee_id, work_hour_1: workHours[0], work_hour_2: workHours[1], work_hour_3: workHours[2], work_hour_4: workHours[3], work_hour_5: workHours[4], work_hour_6: workHours[5], work_hour_7: workHours[6], work_hour_8: workHours[7], work_date: work.work_date };
        }
        return { id: null, employee_id: emp.id, work_hour_1: null, work_hour_2: null, work_hour_3: null, work_hour_4: null, work_hour_5: null, work_hour_6: null, work_hour_7: null, work_hour_8: null, work_date: date };
      }));
      return res.json(result);
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json(err); }
  }

  async getScedulePagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { date, size } = req.query;
      const currentDate = dayjs(date as string);
      const absSize = Math.abs(Number(size));
      const direction = Number(size) > 0 ? 'forward' : 'backward';
      const scheduleList: any[] = [];
      for (let i = 0; i < absSize; i++) {
        const dateToLoad = direction === 'forward' ? currentDate.add(i, 'day').format('YYYY-MM-DD') : currentDate.subtract(i, 'day').format('YYYY-MM-DD');
        const fakeReq = { ...req, query: { ...req.query, date: dateToLoad } } as any;
        const schedule = await new Promise<any>((resolve, reject) => {
          const fakeRes: any = {
            json: (data: any) => { resolve(data); return fakeRes; },
            status: (code: number) => ({ json: (data: any) => { reject(new Error('inner error')); } }),
          };
          this.getScedule(fakeReq, fakeRes);
        });
        scheduleList.push({ date: dateToLoad, schedule });
      }
      return res.json(scheduleList);
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json(err); }
  }

  async getTotalSchedule(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const cars = await getCarsIn(ds, sto_id);
      const workers = await getWorkers(ds, sto_id);
      const schedule = await getSchedule(ds, sto_id);
      const result = await Promise.all(cars.map(async (car) => {
        const normHours = await getNormHours(ds, sto_id, car.id);
        const employeeHours = workers.map((emp) => ({
          employee_id: emp.id, employee_name: emp.full_name,
          employee_hours: schedule.filter((s) => s.employee_id === emp.id).reduce((sum, item) => sum + [1,2,3,4,5,6,7,8].filter((h) => (item as any)[`work_hour_${h}`] === car.id).length, 0),
        }));
        return { car_name: `${car.name} ${car.car_number || ''}`, totalHours: normHours, employeeHours };
      }));
      return res.json(result);
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getCashPagination(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const { date, size } = req.query;
      const currentDate = dayjs(date as string);
      const absSize = Math.abs(Number(size));
      const direction = Number(size) > 0 ? 'forward' : 'backward';
      const startDate = direction === 'forward' ? currentDate : currentDate.subtract(absSize, 'day');
      const cashList: any[] = [];
      for (let i = 0; i < absSize; i++) {
        const dateToLoad = startDate.add(i, 'day').format('YYYY-MM-DD');
        const fakeReq = { ...req, query: { ...req.query, date: dateToLoad } } as any;
        const items = await new Promise<any[]>((resolve) => {
          const fakeRes = { json: (data: any) => { resolve(data); return fakeRes; }, status: () => fakeRes } as any;
          this.getCashByDate(fakeReq, fakeRes);
        });
        cashList.push(...items);
      }
      return res.json(cashList);
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json(err); }
  }

  async getStats(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const stat = await Promise.all([...Array(12)].map((_, i) => getCars(ds, sto_id).then((cars) => cars.filter((c) => c.out_fact && new Date(c.out_fact).getMonth() === i && new Date(c.out_fact).getFullYear() === new Date().getFullYear()))));
      const results = await Promise.all(stat.map(async (monthCars, month) => {
        const monthlyCosts = (await getCosts(ds, sto_id)).filter((c) => c.payment_date && new Date(c.payment_date).getMonth() === month && new Date(c.payment_date).getFullYear() === new Date().getFullYear()).reduce((s, c) => s + (parseFloat(c.cost as any) || 0), 0);
        let totalRevenue = 0, totalDbr = 0;
        await Promise.all(monthCars.map(async (car) => {
          const [clientCost, materials, costs, paint, salary] = await Promise.all([totalClientCost(ds, sto_id, car.id), materialsCost(ds, sto_id, car.id), totalCarCostAlt(ds, sto_id, car.id), paintCost(ds, sto_id, car.id), totalCarSalary(ds, sto_id, car.id)]);
          totalRevenue += (parseFloat(car.price as any) || 0) + clientCost;
          totalDbr += (car.price || 0) + clientCost - materials - costs - salary - (car.paint || 0);
        }));
        return { month, totalRevenue, totalDbr, monthlyCosts };
      }));
      const transformData = (results: any[]) => results.map((res) => ({ ...res, rent: (100 * res.totalDbr) / res.totalRevenue, cost: (100 * res.monthlyCosts) / res.totalRevenue }))
        .reduce((acc: any, curr: any) => { Object.entries(curr).forEach(([key, value]) => { if (key !== 'month') { acc[key] = acc[key] || {}; acc[key][curr.month] = value; } }); return acc; }, {});
      return res.json(transformData(results));
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json({ message: 'РћС€РёР±РєР° РїСЂРё РїРѕР»СѓС‡РµРЅРёРё СЃС‚Р°С‚РёСЃС‚РёРєРё' }); }
  }

  async getStatsTable(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const result: any[] = [];
      for (let i = 1; i <= 12; i++) {
        const year = new Date().getFullYear();
        const [salaryCars, salary, cars, costs, carCosts] = await Promise.all([
          getSalaryCarsByCarOut(ds, sto_id).then((s) => s.filter((x) => x.salary_date && new Date(x.salary_date as any).getMonth() + 1 === i && new Date(x.salary_date as any).getFullYear() === year)),
          getSalary(ds, sto_id).then((s) => s.filter((x) => x.salary_date && new Date(x.salary_date as any).getMonth() + 1 === i && new Date(x.salary_date as any).getFullYear() === year)),
          getCars(ds, sto_id).then((c) => c.filter((x) => x.out_fact && new Date(x.out_fact).getMonth() + 1 === i && new Date(x.out_fact).getFullYear() === year)),
          getCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && new Date(x.payment_date).getMonth() + 1 === i && new Date(x.payment_date).getFullYear() === year)),
          getCarCosts(ds, sto_id).then((c) => c.filter((x) => x.payment_date && new Date(x.payment_date).getMonth() + 1 === i && new Date(x.payment_date).getFullYear() === year)),
        ]);
        const carDetailCosts = await Promise.all(cars.map((car) => totalDetailCost(ds, sto_id, car.id)));
        const salaryStat = salary.reduce((s, x) => s + (parseFloat(x.earned as any) || 0), 0) + salaryCars.reduce((s, x) => s + (parseFloat(x.earned as any) || 0), 0);
        const detailStat = carDetailCosts.reduce((s, x) => s + (parseFloat(x as any) || 0), 0);
        const sumCategory = (arr: any[], cat: string) => arr.filter((c) => c.category === cat).reduce((s, x) => s + (parseFloat(x.cost) || 0), 0);
        result.push({
          salary: salaryStat, details: detailStat,
          consumables: sumCategory(costs, COST_CATEGORY_CONSUMABLES), returns: sumCategory(carCosts, COST_CATEGORY_RETURNS),
          paint: sumCategory(carCosts, COST_CATEGORY_PAINT), marketing: sumCategory(costs, COST_CATEGORY_MARKETING),
          rent: sumCategory(costs, COST_CATEGORY_RENT), taxes: sumCategory(costs, COST_CATEGORY_TAXES), maintenance: sumCategory(costs, COST_CATEGORY_MAINTENANCE),
          variable: salaryStat + detailStat + sumCategory(costs, COST_CATEGORY_CONSUMABLES) + sumCategory(carCosts, COST_CATEGORY_RETURNS) + sumCategory(carCosts, COST_CATEGORY_PAINT),
          const: sumCategory(costs, COST_CATEGORY_MARKETING) + sumCategory(costs, COST_CATEGORY_RENT) + sumCategory(costs, COST_CATEGORY_TAXES) + sumCategory(costs, COST_CATEGORY_MAINTENANCE),
          income: cars.reduce((s, c) => s + (parseFloat(c.price as any) || 0), 0),
        });
      }
      return res.json(result);
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getCostCategory(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const costs = await getCosts(ds, sto_id);
      const unique = [...new Set(costs.map((c) => c.expense_type))];
      return res.json(unique.map((cat) => ({ subcategory: cat || '' })));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getFirstScheduleDate(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const cars = await getCars(ds, sto_id).then((c) => c.filter((x) => !x.out_fact));
      const carsId = cars.filter((c) => c.in_plan).map((c) => c.id);
      const schedule = await getSchedule(ds, sto_id);
      for (const entry of schedule) {
        if ([1,2,3,4,5,6,7,8].some((h) => carsId.includes((entry as any)[`work_hour_${h}`]))) {
          return res.json(new Date(entry.work_date));
        }
      }
      return res.json(new Date());
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }

  async getSalaryByCarId(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const car_id = Number(req.query.id);
      const salary = (await getSalaryCarsByCarOut(ds, sto_id)).filter((s) => s.car_id === car_id);
      const employees = await getEmployees(ds, sto_id);
      return res.json(salary.map((s) => ({ ...s, full_name: employees.find((e) => e.id === s.employee_id)?.full_name ?? null })));
    } catch (err) { logError('SummaryController', 'Unhandled error', err); return res.status(500).json(err); }
  }

  async getCashTransactions(req: Request, res: Response): Promise<Response> {
    try {
      const sto_id = getRequestStoId(req);
      const ds = getTenantDS(sto_id);
      const [cars, cashTransactions, users] = await Promise.all([
        getCars(ds, sto_id).then((c) => c.filter((x) => x.pay_type === PAY_TYPE_CASH || x.prepayment_paytipe === PAY_TYPE_CASH)),
        ds.getRepository(CashTransactionEntity).find({ where: { sto_id } }),
        mainDataSource.getRepository(UserEntity).find(),
      ]);
      const carsMapped = cars.map((c) => ({ name: c.name, price: c.pay_type === PAY_TYPE_CASH ? c.price : null, prepayment: c.prepayment_paytipe === PAY_TYPE_CASH ? c.prepayment : null, info: (c as any).info || '', date: c.out_fact || c.in_fact }));
      const transactionsMapped = cashTransactions.map((t) => ({ name: users.find((u) => u.id === t.user_id)?.name ?? null, price: t.withdrawal, prepayment: null, info: t.info, date: t.withdrawal_date }));
      return res.json(_.sortBy([...transactionsMapped, ...carsMapped], 'date'));
    } catch (err) { return res.status(500).json({ message: 'РћС€РёР±РєР°' }); }
  }
}

export default new SummaryController();


