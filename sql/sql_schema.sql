CREATE DATABASE IF NOT EXISTS mainDb;
USE mainDb;
CREATE TABLE IF NOT EXISTS sto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    INN VARCHAR(20) NULL,
    OGRNIP VARCHAR(20) NULL,
    post_index VARCHAR(10) NULL,
    address VARCHAR(150) NULL,
    website VARCHAR(20) NULL,
    contacts VARCHAR(20) NULL,
    sub_date DATE,
    db_name VARCHAR(30) NOT NULL,
    hour_price 	decimal(10,3) NOT NULL,
    paint_k float NOT NULL,
    repair_k float NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(30) NOT NULL,
    password VARCHAR(30) NOT NULL,
    role INT,
    name VARCHAR(50),
    sto_id INT NOT NULL,
    FOREIGN KEY (sto_id) REFERENCES sto(id)
);

CREATE DATABASE IF NOT EXISTS auto_service_db;
USE auto_service_db;

CREATE TABLE IF NOT EXISTS cars (
    id INT NOT NULL,
    version INT NOT NULL,
    user_login VARCHAR(50) NOT NULL,
    car_number VARCHAR(30),
    name VARCHAR(40),
    client_name VARCHAR(150) NULL,
    full_name VARCHAR(40),
    contacts VARCHAR(20),
    priem VARCHAR(10),
    in_plan DATE,
    in_fact DATE,
    out_plan DATE,
    out_fact DATE,
    price INT,
    paint INT NULL,
    prepayment INT,
    info VARCHAR(255),
    pay_type VARCHAR(10),
    prepayment_paytipe VARCHAR(10) DEFAULT 'безнал',
    detail BOOLEAN DEFAULT 1,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version)
    );

CREATE TABLE IF NOT EXISTS details (
    id INT NOT NULL,
    version INT NOT NULL,
    user_login VARCHAR(50) NOT NULL,
    car_id INT NOT NULL,
    name VARCHAR(40),
    price INT,
    cost_client INT,
    p_date DATE,
    in_p DATE,
    in_f DATE,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version),
    FOREIGN KEY (car_id) REFERENCES cars(id)
    );

CREATE TABLE IF NOT EXISTS kpi (
    id INT NOT NULL PRIMARY KEY,
    kpi INT DEFAULT 100
);

INSERT INTO kpi (id)
VALUES (1), (2), (3), (4), (5);

CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    position VARCHAR(20) NOT NULL,
    hire_date DATE NOT NULL,
    termination_date DATE,
    image int(11) DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS salary_cars (
    id INT NOT NULL,
    version INT NOT NULL,
    salary_type VARCHAR(50),
    car_id INT NOT NULL,
    salary_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    employee_id INT,
    earned INT,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version),
    FOREIGN KEY (car_id) REFERENCES cars(id),
    FOREIGN KEY (employee_id) REFERENCES employees(id)
    );

CREATE TABLE IF NOT EXISTS salary (
    id INT NOT NULL,
    version INT NOT NULL,
    salary_type VARCHAR(50),
    salary_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    employee_id INT,
    earned INT,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version),
    FOREIGN KEY (employee_id) REFERENCES employees(id)
    );

CREATE TABLE IF NOT EXISTS received (
    id INT NOT NULL,
    version INT NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    amount INT,
    employee_id INT NOT NULL,
    info VARCHAR(50),
    type ENUM('нал', 'безнал'),
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version),
    FOREIGN KEY (employee_id) REFERENCES employees(id)
    );

CREATE TABLE IF NOT EXISTS schedule (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    work_hour_1 INT NULL,
    work_hour_2 INT NULL,
    work_hour_3 INT NULL,
    work_hour_4 INT NULL,
    work_hour_5 INT NULL,
    work_hour_6 INT NULL,
    work_hour_7 INT NULL,
    work_hour_8 INT NULL,
    work_date DATE,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (work_hour_1) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_2) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_3) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_4) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_5) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_6) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_7) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (work_hour_8) REFERENCES cars(id) ON DELETE SET NULL ON UPDATE CASCADE,
    UNIQUE (employee_id, work_date)
    );

CREATE TABLE IF NOT EXISTS car_costs (
    id INT NOT NULL,
    version INT NOT NULL,
    expense_type VARCHAR(30),
    category VARCHAR(30),
    info VARCHAR(100),
    cost INT,
    car_id INT NOT NULL,
    payment_date DATE,
    receipt_date DATE,
    timestamp DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version),
    FOREIGN KEY (car_id) REFERENCES cars(id)
    );

CREATE TABLE IF NOT EXISTS costs (
    id INT NOT NULL,
    version INT NOT NULL,
    expense_type VARCHAR(30),
    category VARCHAR(30),
    info VARCHAR(100),
    cost INT,
    payment_date DATE,
    receipt_date DATE,
    timestamp DATETIME,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, version)
    );

CREATE TABLE IF NOT EXISTS work_details(
    id INT NOT NULL,
    version INT NOT NULL,
    car_id INT NOT NULL,
    name  VARCHAR(40),
    repair_work INT,
    paint_work INT,
    total_cost INT,
    work_type VARCHAR(40),
    repair_hours INT,
    installation_hours INT,
    RS_hours INT,
    paint_hours INT,
    is_changed BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN NULL,
    PRIMARY KEY (id, version),
    FOREIGN KEY (car_id) REFERENCES cars(id)
);

CREATE TABLE IF NOT EXISTS images (
    id INT(11) NOT NULL,
    file longblob DEFAULT NULL,
    mime VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS cash_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    withdrawal INT NOT NULL,
    info VARCHAR(150) NULL,
    withdrawal_date DATE NOT NULL
);
