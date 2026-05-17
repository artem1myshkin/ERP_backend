# RefreshAuto Backend

Backend-часть ERP-системы для кузовного автосервиса и сети СТО. Приложение отвечает за авторизацию, работу с клиентскими машинами, запчастями, зарплатами, расходами, кассой, KPI, шахматкой загрузки и справочником СТО.

Текущий стек:

- `NestJS` + `Express`
- `TypeORM`
- `PostgreSQL`
- `MinIO` для хранения изображений
- `JWT` для авторизации
- `Swagger` для просмотра API

## Назначение

Система автоматизирует повседневную работу автосервиса:

- ведение списка машин и их статусов
- учет запчастей и контроля поставок
- расчет зарплат, выплат и материалов
- учет расходов и кассовых движений
- загрузку сотрудников по дням и часам
- хранение данных нескольких СТО в одной базе через `sto_id`
- хранение фото сотрудников и логотипов СТО в MinIO вместо blob-полей в БД

## Основные модули

Модули API находятся в [src/modules](C:/projects/RefreshAuto/backend/src/modules):

- `auth`: логин, верификация токена, выдача JWT
- `sto`: карточка СТО и общие настройки сервиса
- `users`: пользователи, роли, привязка к СТО
- `cars`: машины, даты, оплаты, статусы ремонта
- `details`: запчасти и контроль поступления
- `work-details`: работы по машине
- `employees`: сотрудники и кадровые данные
- `work-schedule`: шахматка загрузки сотрудников
- `salary`, `salary-cars`, `received`: зарплаты, начисления, выплаты
- `costs`, `car-costs`: общие расходы и расходы по машине
- `cash-transactions`: кассовые операции
- `summary`: агрегаты для списка, кассы, статистики и шахматки
- `images`: загрузка и получение изображений через MinIO
- `kpi`: KPI-показатели
- `order`: документы и заказ-наряды

## Архитектура данных

После миграции проект работает по схеме:

- одна основная база `PostgreSQL`
- логическое разделение данных по `sto_id`
- файлы и изображения хранятся в `MinIO`

Базовая миграция: [1714000000000-Init.ts](C:/projects/RefreshAuto/backend/src/database/migrations/1714000000000-Init.ts)

При старте приложения backend:

- поднимает подключение к основной БД
- инициализирует источники данных
- проверяет наличие bucket в MinIO и создаёт его при необходимости
- публикует API с префиксом `/api`
- поднимает Swagger на `/api/docs`

## Требования

- `Node.js 18+`
- `npm`
- `PostgreSQL 16+`
- `MinIO`

Для локального Docker-запуска этого репозитория достаточно `docker compose`.

## Переменные окружения

Пример лежит в [.env.example](C:/projects/RefreshAuto/backend/.env.example).

Ключевые переменные:

```env
DB_HOST=db
DB_PORT=5432
DB_USER=postgres
DB_PASS=your_postgres_password
DB_NAME=maindb

secret=your_jwt_secret
elem=1500/1200

MINIO_ENDPOINT=minio
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin123
MINIO_BUCKET=sto-images
```

Важно:

- для запуска внутри `docker compose` используй `DB_HOST=db` и `MINIO_ENDPOINT=minio`
- для запуска backend вне Docker можно использовать `localhost`
- `secret` обязателен, иначе логин падает на генерации JWT

## Локальный запуск без Docker

1. Установить зависимости:

```bash
npm install
```

2. Поднять `PostgreSQL` и `MinIO`
3. Создать `.env` по образцу `.env.example`
4. Применить миграции:

```bash
npm run migration:run
```

5. Запустить backend:

```bash
npm run dev
```

По умолчанию приложение слушает `http://localhost:5080`, API доступно по `http://localhost:5080/api`, Swagger по `http://localhost:5080/api/docs`.

## Запуск через Docker Compose

Файл: [docker-compose.yml](C:/projects/RefreshAuto/backend/docker-compose.yml)

Поднимает:

- `refreshauto-db`
- `refreshauto-minio`
- `refreshauto-backend`
- `refreshauto-pgadmin`

Команды:

```bash
docker compose up -d --build
```

Полезные сервисы:

- Backend: `http://localhost:5080`
- Swagger: `http://localhost:5080/api/docs`
- PostgreSQL: `localhost:5432`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`
- pgAdmin: `http://localhost:8081`

## Скрипты

- `npm run dev`: разработка через `ts-node`
- `npm run start`: запуск собранного backend
- `npm run build`: тесты + typecheck + production build
- `npm run test`: тесты `jest`
- `npm run typecheck`: проверка TypeScript
- `npm run migration:run`: запуск миграций
- `npm run migration:revert`: откат последней миграции
- `npm run migration:generate`: генерация миграции

## Импорт данных

Проект уже переведён с MySQL на PostgreSQL. Для миграции старых данных использовался отдельный конвертер дампов, который:

- вырезает blob-изображения из старых MySQL-дампов
- адаптирует данные под новую PostgreSQL-схему
- переносит идентификаторы и `sto_id` под multi-STO setup
- оставляет файловое хранение изображений за MinIO

Готовые SQL-дампы для PostgreSQL импортируются отдельно, после чего backend можно просто пересоздать.

## Типовой production-flow

1. Обновить код из git
2. Проверить `.env`
3. Пересобрать backend-контейнер:

```bash
docker compose up -d --build --force-recreate app
```

4. Проверить логи:

```bash
docker logs --tail 200 refreshauto-backend
```

## Диагностика

Частые проблемы:

- `secretOrPrivateKey must have a value`
  Причина: не задан `secret` в `.env`

- `The specified bucket does not exist`
  Причина: backend стартовал без корректного `MINIO_*` окружения или MinIO недоступен

- frontend получает HTML вместо JSON
  Причина: неверный `VITE_API_URL` на frontend или запросы уходят не в backend

- логин работает, но часть данных пустая
  Причина: не импортированы данные или выбран не тот `sto_id`

## Связанные репозитории

- frontend: [C:/projects/RefreshAuto/frontend](C:/projects/RefreshAuto/frontend)

