# CLAUDE.md — Project Index

> Auto-generated reference. Re-run `index-project` skill to update.
> Last updated: 2026-04-02

## Project Overview

`erp` is a Node.js/TypeScript REST API backend for an auto-repair shop (СТО) management ERP system. It serves multiple tenants (СТО companies), each isolated in its own MySQL database. The system tracks cars in repair, employee schedules, salaries, part costs, financial summaries, and document generation (act/order-outfit). Users are mechanics, managers, and admins distinguished by numeric roles.

## Tech Stack

- **Runtime:** Node.js, TypeScript 5.4, compiled to `dist/` via `tsc`
- **Framework:** Express 4
- **Database:** MySQL 2 (mysql2/promise), one pool per tenant DB + one shared `mainDb`
- **Auth:** JWT (jsonwebtoken), bcryptjs for password hashing
- **In-memory cache:** Plain JS arrays on singleton objects (MainMapping, ServiceMapping)
- **Utilities:** dayjs (date validation), lodash (groupBy/maxBy for versioned records), multer (image upload), xlsx, html-docx-js (document generation)
- **Dev:** ts-node + nodemon, Jest (test runner — no tests yet beyond `User.test.js`)
- **Config:** dotenv — env vars: `HOST`, `PORT`, `USER`, `PASS`, `secret`

## Directory Structure

```
backend/
├── server.ts                 # Entry point — Express app, port 5080, /api prefix
├── connection.ts             # MySQL pool factory; pools keyed by DB name
├── tsconfig.json             # target ES2020, CommonJS, outDir dist/
├── package.json
├── types/
│   └── index.ts              # All shared interfaces
├── mapping/
│   ├── mainMapping.ts        # MainMapping singleton — mainDb pool + users/sto arrays + DB provisioning
│   └── serviceMapping.ts     # ServiceMapping singleton — per-STO in-memory cache + CRUD helpers
├── models/
│   ├── mainModels/
│   │   ├── Online.ts         # Session registry: logged-in users + their DB connection
│   │   ├── Users.ts          # User CRUD against MainMapping cache
│   │   ├── STO.ts            # STO CRUD against MainMapping cache
│   └── serviceModels/
│       ├── Cars.ts           # Core entity — versioned records, rich query methods
│       ├── Details.ts        # Spare parts per car
│       ├── WorkDetails.ts    # Labour/work lines per car
│       ├── CarCosts.ts       # Per-car expenses
│       ├── Costs.ts          # General shop expenses
│       ├── Employees.ts      # Employee master data
│       ├── Salary.ts         # Generic salary records
│       ├── SalaryCars.ts     # Per-car salary assignments
│       ├── Received.ts       # Cash received from employees
│       ├── WorkSchedule.ts   # Employee daily schedule (work_hour_1..8 = car_id slots)
│       ├── Images.ts         # Binary image BLOB store
│       ├── CashTransactions.ts # Cash withdrawal log
│       ├── Summary.ts        # Aggregate queries (joins across cached tables)
│       └── Order.ts          # Document generation (act, list, order_outfit)
├── controllers/
│   ├── mainControllers/      # authController, usersController, STOController
│   └── serviceControllers/   # one controller per service model
├── routers/
│   ├── index.ts              # Mounts all sub-routers under /api
│   ├── mainRouters/          # usersRouter, STORouter
│   └── serviceRouters/       # one router per resource
├── middleware/
│   ├── roleMiddleware.ts     # JWT role gate — accepts array of allowed roles
│   └── updateMiddleware.ts   # Price-change guard for role-2 users
└── date.ts                   # Date utility helpers
```

## Key Files — Read These First

| File | Purpose |
|------|---------|
| `types/index.ts` | Single source of truth for all interfaces |
| `mapping/mainMapping.ts` | Bootstraps mainDb, holds users/sto cache, provisions new tenant DBs |
| `mapping/serviceMapping.ts` | Per-STO in-memory data + CRUD bridge to MySQL; resolves sto_id from JWT |
| `models/mainModels/Online.ts` | Login session registry; connects tenant DB on first login |
| `models/serviceModels/Cars.ts` | Most complete example of the versioning pattern |
| `middleware/updateMiddleware.ts` | Role-2 price-edit restriction logic |
| `controllers/mainControllers/authController.ts` | Login flow: bcrypt + JWT + Online session creation |

## Core Interfaces & Types (from types/index.ts)

| Interface | Key Fields |
|-----------|-----------|
| `User` | `id`, `login`, `password` (hashed), `role` (0/1/2), `name`, `sto_id` |
| `STORecord` | `id`, `name`, `db_name`, `INN`, `OGRNIP`, `address`, `sub_date`, `logo_id`, `hour_price`, `paint_k`, `repair_k` |
| `Car` | `id`, `version`, `user_login`, `car_number`, `name`, `client_name`, `contacts`, `priem`, `in_plan/in_fact/out_plan/out_fact`, `price`, `paint`, `prepayment`, `pay_type`, `prepayment_paytipe`, `detail`, `is_deleted` |
| `Employee` | `id`, `full_name`, `position`, `hire_date`, `termination_date`, `image` |
| `Detail` | `id`, `version`, `car_id`, `name`, `price`, `cost_client`, `p_date`, `in_p`, `in_f`, `is_deleted` |
| `Salary` | `id`, `version`, `salary_type`, `salary_date`, `employee_id`, `earned`, `is_deleted` |
| `SalaryCar` | `id`, `version`, `salary_type`, `car_id`, `salary_date`, `employee_id`, `earned`, `is_deleted` |
| `Cost` | `id`, `version`, `expense_type`, `category`, `info`, `cost`, `payment_date`, `receipt_date`, `timestamp`, `is_deleted` |
| `CarCost` | same as Cost + `car_id` |
| `ReceivedItem` | `id`, `version`, `date`, `amount`, `employee_id`, `info`, `type` ('нал'/'безнал'), `is_deleted` |
| `Schedule` | `id`, `employee_id`, `work_hour_1..8` (nullable car_id FK), `work_date` |
| `WorkDetail` | `id`, `version`, `car_id`, `name`, `repair_work`, `paint_work`, `total_cost`, `work_type`, `repair_hours`, `installation_hours`, `RS_hours`, `paint_hours`, `is_changed`, `is_deleted` |
| `ImageRecord` | `id`, `file` (Buffer), `mime` |
| `CashTransaction` | `id`, `user_id`, `withdrawal`, `info`, `withdrawal_date` |
| `KpiItem` | `id`, `kpi` (default 100) — 5 rows, ids 1-5 |
| `ServiceDB` | Aggregate: `sto_id` + all cached table arrays |
| `ConnectionWrapper` | `query(sql, params?, cb?)`, `connect(cb)`, `end(cb?)` — wraps mysql2 Pool |
| `OnlineUser` | `id`, `role`, `connection: ConnectionWrapper`, `sto_id` |
| `JwtPayload` | `id` (user id), `roles` (number), `db_name` (actually sto_id number) |

## Architecture & Patterns

### Multi-tenant: one MySQL DB per СТО

Each СТО has its own MySQL database (`db_name` field on `STORecord`). A single shared `mainDb` database holds `users` and `sto` tables. On first login, `authController` looks up the user's `sto_id`, resolves `sto.db_name`, and calls `connection(sto.db_name)` to create a pool for that tenant. All subsequent service queries use that tenant connection retrieved via `Online.getOnlineConn(online_id)`.

`ServiceMapping.getSTOId(token)` extracts `userId` from the JWT, looks it up in `MainMapping.users[]`, and returns `user.sto_id` — this is the primary tenant-resolution path in every controller.

### In-memory cache (MainMapping + ServiceMapping)

**MainMapping** (singleton, initialised on module load):
- `maindbConnection` — pool to `mainDb`
- `users[]` — full users table loaded at startup; mutated in-place on create/update/delete
- `sto[]` — full sto table loaded at startup

**ServiceMapping** (singleton):
- `dbs: ServiceDB[]` — one entry per logged-in STO, populated when `Online` is constructed
- Each `ServiceDB` holds all rows from 13 tenant tables in memory
- Reads go to the cache; writes go to MySQL **and** mutate the in-memory array simultaneously (write-through)
- `ServiceMapping.addDB` / `removeDB` called by `Online` constructor / `Online.disconnect`

### Version-control pattern for records

Versioned entities (`cars`, `details`, `salary`, `salary_cars`, `car_costs`, `costs`, `received`, `work_details`) use a composite primary key `(id, version)`.

- **Create:** `id = last_element.id + 1`, `version = 1`; inserted as new row.
- **Update:** does NOT UPDATE the existing row. Instead inserts a new row with the same `id` and `version + 1`. The in-memory array keeps all versions.
- **Read (latest):** `_.groupBy(data, 'id')` then `_.maxBy(group, 'version')` then filter `!is_deleted`.
- **Soft delete:** set `is_deleted = true` via update (creates new version).
- **Hard delete:** not implemented for most entities.

### JWT Auth & Roles

Token payload: `{ id: userId, roles: roleNumber, db_name: sto_id }`.

| Role | Who | Restrictions |
|------|-----|-------------|
| `0` | Admin / owner | Full access to all endpoints |
| `1` | Manager | Access to cars and most read endpoints |
| `2` | Mechanic | Cars CRUD; **cannot change price** (enforced by `updateMiddleware`) |

`roleMiddleware(roles[])` — checks token exists and `userRoles` appears in the allowed list.

`updateMiddleware(table)` — for role-2 users, finds the current record version in cache and blocks the request if the `price`/`cost` field changes. Role 0 and 1 bypass this check entirely.

Token expiry: 30 days. `verify` endpoint additionally checks that the user has an active `Online` session (server restart invalidates tokens).

## Module Dependency Chain

```
Router → roleMiddleware / updateMiddleware → Controller → Model → ServiceMapping/MainMapping → ConnectionWrapper → MySQL Pool
```

- Routers bind controller methods and apply middleware.
- Controllers resolve `sto_id` from JWT via `ServiceMapping.getSTOId()`, get the DB connection via `Online.getOnlineConn(online_id)`, then call Model methods.
- Models read from the in-memory cache (`ServiceMapping.dbs`) for reads; call `ServiceMapping.create/update/delete` + mutate the cache array for writes.
- `ServiceMapping` / `MainMapping` use `ConnectionWrapper.query()` which wraps mysql2 pool.

## Key Singletons

| Singleton | Location | Holds |
|-----------|----------|-------|
| `MainMapping` | `mapping/mainMapping.ts` | mainDb pool, `users[]`, `sto[]`, `_tableSchemas[]` (DDL for tenant DB provisioning) |
| `ServiceMapping` (default export) | `mapping/serviceMapping.ts` | `dbs: ServiceDB[]` — one per active STO session |
| `Online` (static class) | `models/mainModels/Online.ts` | `users: Online[]` — active login sessions with their `ConnectionWrapper` |

## API Endpoints Summary

Base path: `/api`

### Auth (no prefix router, direct on `/api`)
| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET/POST | `/api/login` | public | Login: returns JWT, creates Online session |
| GET/POST | `/api/verify` | public | Verify JWT + Online session exists |

### `/api/users` — User management (mainDb)
| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/getAll` | 0 | All users |
| GET | `/getBySTO` | 0 | Users by sto_id |
| GET | `/getById` | 0 | Single user by id |
| GET | `/getByLogin` | 0 | User by login |
| GET | `/getByName` | 0 | Users by name + sto_id |
| GET | `/getByRole` | 0 | Users by role + sto_id |
| GET | `/getSTO` | 0 | Get sto_id for user |
| POST | `/create` | 0 | Create user (hashes password) |
| PUT | `/update` | 0 | Update user |
| DELETE | `/delete` | 0 | Delete user |

### `/api/sto` — STO management (mainDb)
| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/getAll` | 0 | All STOs |
| GET | `/getById` | 0 | STO by id |
| GET | `/getByDbName` | 0 | STO by db_name |
| GET | `/getByName` | 0 | STO by name |
| PUT | `/update` | 0 | Update STO |
| POST | `/create` | 0 | Create STO + provisions new tenant MySQL DB |

### `/api/cars` — Cars (tenant DB, versioned)
| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/getAll` | 0,1,2 | All cars (latest version, not deleted) |
| GET | `/getMaxId` | 0,1,2 | Count of unique cars |
| GET | `/getAllPagination?pageParam=&size=` | 0,1,2 | Paginated cars |
| GET | `/getAllVersion` | 0,1,2 | All versions of all cars |
| GET | `/getMaxIdVersion` | 0,1,2 | Total row count including versions |
| GET | `/getAllVersionPagination` | 0,1,2 | Paginated version history |
| GET | `/getById?id=` | 0,1,2 | Single car latest version |
| GET | `/getByDate?date=` | 0,1,2 | Cars by out_fact date |
| GET | `/getByDates` | 0,1,2 | Cars in date range (legacy, unimplemented) |
| GET | `/getCarsIn` | 0,1,2 | Cars with in_fact set, no out_fact |
| GET | `/getCarsOnList` | 0,1,2 | Cars without out_fact |
| GET | `/getCashCars` | 0,1,2 | Cars with cash payment |
| GET | `/getUndefinedCars` | 0,1,2 | Completed cars missing pay_type |
| POST | `/create` | 0,1,2 | Create car (version 1) |
| PUT | `/update` | 0,1,2 + updateMw | Update car (new version) |
| DELETE | `/delete` | 0 | Delete car (legacy, unimplemented) |

### `/api/carCosts` — Per-car expenses (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getByID`, `getTotalCost`, `getTotalCostAlt`, `paintCost`, `getByDate`, `getSumByDate`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/costs` — General expenses (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getByID`, `getByDate`, `getSumByDate`, `getSumUpToDate`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/details` — Spare parts per car (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getByID`, `getStatus`, `getTotalClientCost`, `getTotalCost`, `getByDate`, `getSumByDate`, `getByCarId`
POST: `create`, `createCount` | PUT: `update` | DELETE: `delete`

### `/api/received` — Cash received from employees (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getAllVersion`, `getByID`, `totalEmployeeReceived`, `totalReceived`, `getByDate`, `getSumByDate`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/employees` — Employee master data (role 0 only)
GET: `getAll`, `getWorkers`, `getMaxId`, `getAllPagination`, `getByID`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/salary` — Salary records (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getAllVersion`, `getByID`, `totalEarned`, `totalEmployeeEarned`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/salaryCars` — Per-car salary assignments (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getAALL`, `getByID`, `materials`, `getTotalSalary`, `getByCarId`, `totalEmployeeEarned`, `totalEarned`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/workSchedule` — Employee schedule (role 0 only)
GET: `getAll`, `getMaxId`, `getAllPagination`, `getById`, `getByDate`
POST: `create` | PUT: `update` | DELETE: `delete`

### `/api/workDetails` — Labour lines per car (role 0 only)
GET: `getAll`, `getByCar`
POST: `create` | PUT: `update`

### `/api/kpi` — KPI settings (roles 0,1,2)
GET: `getAll` | PUT: `update`

### `/api/order` — Document generation (role 0 only)
POST: `act` — generates acceptance act (docx)
POST: `list` — generates parts list (docx/xlsx)
POST: `order_outfit` — generates order-outfit document

### `/api/images` — Binary images (role 0 only)
GET: `getAll`, `getById`
POST: `create` (multipart, field `image`) | PUT: `update` (multipart) | DELETE: `delete`

### `/api/summary` — Aggregate / reporting (role 0 only)
GET: `getJoinedSalary`, `getTotal`, `getJoinedCosts`, `getCashByDate`, `getList`, `getDebt`, `getTotalCash`, `getValue`, `getDetails`, `getSchedule`, `getTotalSchedule`, `getStats`, `getStatsTable`, `getSchedulePagination`, `getDetailsPagination`, `getCostCategory`, `getCashPagination`, `getFirstScheduleDate`, `getSalaryByCarId`, `getCashTransactions`

### `/api/cashTransactions` — Cash withdrawal log (role 0 only)
GET: `getAll` | POST: `create`

## Important Notes for AI Assistants

1. **No real delete for versioned entities.** `Cars.delete`, `Cars.getByDates`, and a few others are stubs with empty bodies (`/**/`). The `delete` endpoint for `/cars` calls `Cars.deleteCar` which does not exist — it is a legacy `@ts-ignore` path. Do not add implementations without checking the full model.

2. **Update = INSERT new version, not UPDATE row.** When editing a versioned entity, the model does `ServiceMapping.create(table, ...)` (INSERT), not `ServiceMapping.update(...)`. Never call `update()` on a versioned table.

3. **ID generation is array-based, not DB auto-increment.** New car id = `db[last].id + 1`. This is safe only because the in-memory array is the source of truth. If the array is empty, id starts at 1.

4. **`JwtPayload.db_name` is actually `sto_id`** (a number), despite the misleading field name. The real `db_name` string comes from `STORecord`.

5. **Server restart loses all Online sessions.** The `verify` endpoint returns 501 if the user is not in `Online.users[]`, which is cleared on restart. Clients must re-login after a server restart even if the JWT is still valid.

6. **TypeScript `strict: false`.** Many methods lack proper typing. Return types like `Car | MessageResponse` are common — callers must narrow. Avoid enabling strict without fixing all type errors first.

7. **`updateMiddleware` only protects role-2 users from changing `price`/`cost`.** Role-0 and role-1 bypass all price checks. The middleware only covers the tables: `cars`, `car_costs`, `costs`, `details`.

8. **`ServiceMapping.dbs` grows unbounded on concurrent multi-user logins.** If two users from the same STO log in, `addDB` pushes a duplicate `sto_id` entry. All queries use `.find()` which returns the first match — so data stays consistent, but memory leaks.

9. **Connection pool per DB name is lazy and persistent.** `connection.ts` caches pools in a module-level `Map`. Pools are only destroyed on SIGTERM or explicit `end()`. The error handler for `PROTOCOL_CONNECTION_LOST` recreates the pool.

10. **TS migration in progress.** The git status shows all `.js` files deleted and replaced by `.ts` counterparts. The `dist/` directory (compiled output) is not committed. Run `npm run build` before deploying.

11. **`workSchedule` work_hour_1..8 columns are foreign keys to `cars.id`** (with `ON DELETE SET NULL`). Each column represents one work slot in an 8-hour day. Null means the slot is empty.

12. **`date.ts` exists** but is not imported by any observed file — likely a utility leftover.

## Checklist: Adding a New Entity

1. **types/index.ts** — Add the interface with `id`, `version` (if versioned), `is_deleted` (if versioned).
2. **mapping/mainMapping.ts** — Add `CREATE TABLE` DDL to `_tableSchemas[]` if it needs provisioning on new STO creation.
3. **mapping/serviceMapping.ts** — Add table name string to `addDB()` and the corresponding field to `ServiceDB` in types.
4. **models/serviceModels/MyEntity.ts** — Implement class with `getAll`, `getById`, `create`, `update` methods. Follow the versioned pattern from `Cars.ts` or simple pattern from `Employees.ts`.
5. **controllers/serviceControllers/myEntityController.ts** — Resolve `sto_id` via `ServiceMapping.getSTOId(token)`, get connection via `Online.getOnlineConn(online_id)`, delegate to model.
6. **routers/serviceRouters/myEntityRouter.ts** — Wire routes with `roleMiddleware`. Add `updateMiddleware('my_table')` on PUT if price-edit restriction is needed.
7. **routers/index.ts** — Import and mount: `router.use('/myEntity', myEntityRouter)`.
8. **Test** with `npm run dev`, verify in-memory cache is populated on login.
