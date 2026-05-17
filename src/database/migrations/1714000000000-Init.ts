import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1714000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id"       SERIAL PRIMARY KEY,
        "login"    VARCHAR(50)  NOT NULL,
        "password" VARCHAR(255) NOT NULL,
        "role"     INTEGER      NOT NULL,
        "name"     VARCHAR(100) NOT NULL,
        "sto_id"   INTEGER      NOT NULL
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "sto" (
        "id"         SERIAL PRIMARY KEY,
        "name"       VARCHAR(100) NOT NULL,
        "contacts"   VARCHAR(100),
        "INN"        VARCHAR(20),
        "OGRNIP"     VARCHAR(20),
        "post_index" VARCHAR(10),
        "address"    VARCHAR(255),
        "website"    VARCHAR(100),
        "db_name"    VARCHAR(50) NOT NULL,
        "sub_date"   DATE,
        "logo_id"    INTEGER,
        "hour_price" INTEGER NOT NULL DEFAULT 0,
        "paint_k"    INTEGER NOT NULL DEFAULT 0,
        "repair_k"   INTEGER NOT NULL DEFAULT 0
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cars" (
        "id"                 INTEGER      NOT NULL,
        "version"            INTEGER      NOT NULL,
        "sto_id"             INTEGER      NOT NULL,
        "user_login"         VARCHAR(50)  NOT NULL,
        "car_number"         VARCHAR(30),
        "name"               VARCHAR(40),
        "client_name"        VARCHAR(150),
        "full_name"          VARCHAR(40),
        "contacts"           VARCHAR(20),
        "priem"              VARCHAR(10),
        "in_plan"            DATE,
        "in_fact"            DATE,
        "out_plan"           DATE,
        "out_fact"           DATE,
        "price"              INTEGER,
        "paint"              INTEGER,
        "prepayment"         INTEGER,
        "info"               VARCHAR(255),
        "pay_type"           VARCHAR(10),
        "prepayment_paytipe" VARCHAR(10) DEFAULT 'безнал',
        "detail"             BOOLEAN DEFAULT TRUE,
        "is_deleted"         BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "details" (
        "id"          INTEGER     NOT NULL,
        "version"     INTEGER     NOT NULL,
        "sto_id"      INTEGER     NOT NULL,
        "user_login"  VARCHAR(50) NOT NULL,
        "car_id"      INTEGER     NOT NULL,
        "name"        VARCHAR(40),
        "price"       INTEGER,
        "cost_client" INTEGER,
        "p_date"      DATE,
        "in_p"        DATE,
        "in_f"        DATE,
        "is_deleted"  BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "employees" (
        "id"               SERIAL PRIMARY KEY,
        "sto_id"           INTEGER     NOT NULL,
        "full_name"        VARCHAR(100) NOT NULL,
        "position"         VARCHAR(20)  NOT NULL,
        "hire_date"        DATE         NOT NULL,
        "termination_date" DATE,
        "image"            INTEGER
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "salary" (
        "id"          INTEGER     NOT NULL,
        "version"     INTEGER     NOT NULL,
        "sto_id"      INTEGER     NOT NULL,
        "salary_type" VARCHAR(50),
        "salary_date" TIMESTAMP,
        "employee_id" INTEGER,
        "earned"      INTEGER,
        "is_deleted"  BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "salary_cars" (
        "id"          INTEGER     NOT NULL,
        "version"     INTEGER     NOT NULL,
        "sto_id"      INTEGER     NOT NULL,
        "salary_type" VARCHAR(50),
        "car_id"      INTEGER     NOT NULL,
        "salary_date" TIMESTAMP,
        "employee_id" INTEGER,
        "earned"      INTEGER,
        "is_deleted"  BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "costs" (
        "id"           INTEGER     NOT NULL,
        "version"      INTEGER     NOT NULL,
        "sto_id"       INTEGER     NOT NULL,
        "expense_type" VARCHAR(30),
        "category"     VARCHAR(30),
        "info"         VARCHAR(100),
        "cost"         INTEGER,
        "payment_date" DATE,
        "receipt_date" DATE,
        "timestamp"    TIMESTAMP,
        "is_deleted"   BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "car_costs" (
        "id"           INTEGER     NOT NULL,
        "version"      INTEGER     NOT NULL,
        "sto_id"       INTEGER     NOT NULL,
        "expense_type" VARCHAR(30),
        "category"     VARCHAR(30),
        "info"         VARCHAR(100),
        "cost"         INTEGER,
        "car_id"       INTEGER     NOT NULL,
        "payment_date" DATE,
        "receipt_date" DATE,
        "timestamp"    TIMESTAMP,
        "is_deleted"   BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "received" (
        "id"          INTEGER     NOT NULL,
        "version"     INTEGER     NOT NULL,
        "sto_id"      INTEGER     NOT NULL,
        "date"        TIMESTAMP,
        "amount"      INTEGER,
        "employee_id" INTEGER     NOT NULL,
        "info"        VARCHAR(50),
        "type"        VARCHAR(20),
        "is_deleted"  BOOLEAN NOT NULL DEFAULT FALSE,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "schedule" (
        "id"          SERIAL PRIMARY KEY,
        "sto_id"      INTEGER NOT NULL,
        "employee_id" INTEGER NOT NULL,
        "work_hour_1" INTEGER,
        "work_hour_2" INTEGER,
        "work_hour_3" INTEGER,
        "work_hour_4" INTEGER,
        "work_hour_5" INTEGER,
        "work_hour_6" INTEGER,
        "work_hour_7" INTEGER,
        "work_hour_8" INTEGER,
        "work_date"   DATE NOT NULL
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "work_details" (
        "id"                   INTEGER     NOT NULL,
        "version"              INTEGER     NOT NULL,
        "sto_id"               INTEGER     NOT NULL,
        "car_id"               INTEGER     NOT NULL,
        "name"                 VARCHAR(40),
        "repair_work"          INTEGER,
        "paint_work"           INTEGER,
        "total_cost"           INTEGER,
        "work_type"            VARCHAR(40),
        "repair_hours"         INTEGER,
        "installation_hours"   INTEGER,
        "RS_hours"             INTEGER,
        "paint_hours"          INTEGER,
        "is_changed"           BOOLEAN NOT NULL DEFAULT FALSE,
        "is_deleted"           BOOLEAN,
        PRIMARY KEY ("id", "version", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "images" (
        "id"     INTEGER      NOT NULL,
        "sto_id" INTEGER      NOT NULL,
        "key"    VARCHAR(500),
        "mime"   VARCHAR(255),
        PRIMARY KEY ("id", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "kpi" (
        "id"     INTEGER NOT NULL,
        "sto_id" INTEGER NOT NULL,
        "kpi"    INTEGER NOT NULL DEFAULT 100,
        PRIMARY KEY ("id", "sto_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "cash_transactions" (
        "id"              SERIAL PRIMARY KEY,
        "sto_id"          INTEGER      NOT NULL,
        "user_id"         INTEGER      NOT NULL,
        "withdrawal"      INTEGER      NOT NULL,
        "info"            VARCHAR(100),
        "withdrawal_date" TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "cash_transactions"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "kpi"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "images"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "work_details"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "schedule"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "received"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "car_costs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "costs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "salary_cars"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "salary"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "employees"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "details"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "cars"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "sto"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
