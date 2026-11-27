CREATE TABLE USERS (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL CHECK ( role IN ('customer', 'manager') )
);

CREATE TABLE ACCOUNTS (
    id SERIAL PRIMARY KEY,
    account_number VARCHAR(255) UNIQUE NOT NULL,
    cust_id INT REFERENCES USERS(id),
    balance DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE TRANSACTIONS (
    id SERIAL PRIMARY KEY,
    type VARCHAR(255) NOT NULL CHECK ( type IN ('deposit', 'withdraw', 'transfer') ),
    from_account_id INT REFERENCES ACCOUNTS(id),
    to_account_id INT REFERENCES ACCOUNTS(id),
    amount DECIMAL(10, 2),
    status VARCHAR(255) NOT NULL CHECK ( status IN ('pending', 'failed', 'completed') ),
    created_by INT REFERENCES USERS(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE JOBS (
    id SERIAL PRIMARY KEY,
    type VARCHAR(255) NOT NULL,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(255) NOT NULL DEFAULT 'pending' CHECK ( status IN ('pending', 'in_process', 'failed', 'completed') ),
    attempts INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 3,
    last_error VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE REQUESTS(
    id SERIAL PRIMARY KEY,
    type VARCHAR(255) NOT NULL,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(255) NOT NULL DEFAULT 'pending' CHECK ( status IN ('pending', 'cancelled', 'approved') ),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE PASSWORD_RESET_TOKENS(
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES USERS(id),
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Test queries to confirm
INSERT INTO accounts (account_number, cust_id, balance)
VALUES ('4321 8765 0987 6545', 3, 5000);

SELECT u.id, u.name, a.id, a.account_number, a.balance FROM USERS u
JOIN ACCOUNTS a
ON u.id = a.cust_id
WHERE role='customer';

SELECT t.id, t.type, sender.name as sender, fa.account_number as from_account_number, receiver.name as receiver, ta.account_number as to_account_number, t.amount, t.status, t.created_at
FROM TRANSACTIONS t
        JOIN ACCOUNTS fa
                   ON t.from_account_id=fa.id
        JOIN USERS sender
                   ON fa.cust_id=sender.id
        JOIN ACCOUNTS ta
                   ON t.to_account_id=ta.id
        JOIN USERS receiver
                   ON receiver.id=ta.cust_id
WHERE sender.id = 2 OR receiver.id = 2
ORDER BY t.created_at DESC;

SELECT u.name, u.email, a.id, a.balance, a.account_number, u.role
FROM USERS u
JOIN ACCOUNTS a
ON a.cust_id = u.id
WHERE u.id = 1;

SELECT a.id
FROM ACCOUNTS a
WHERE cust_id=2;

SELECT a.id, a.balance, u.password
FROM accounts a
         JOIN users u
              ON u.id=a.cust_id
WHERE cust_id=2;


-- Delete queries which use frequently
DELETE FROM TRANSACTIONS
WHERE id>2702;

DELETE FROM JOBS
WHERE id>2565;

DELETE FROM ACCOUNTS
WHERE id>9000;


-- Select queries for check table data anytime
SELECT * FROM TRANSACTIONS
ORDER BY id;

SELECT * FROM ACCOUNTS
ORDER BY id;

SELECT * FROM USERS
ORDER BY id;

SELECT count(*) FROM JOBS
WHERE status='in_process'
ORDER BY id;

SELECT * FROM REQUESTS
ORDER BY id;

SELECT * FROM PASSWORD_RESET_TOKENS
ORDER BY id;


-- Active console to confirm queries anytime
SELECT MAX(account_number)
FROM ACCOUNTS;

DELETE FROM ACCOUNTS
WHERE account_number = 'NaN';

DELETE FROM TRANSACTIONS
WHERE transactions.status = 'pending';

SELECT * FROM JOBS
WHERE attempts>=2;

ALTER TABLE USERS
ADD CONSTRAINT users_role_check CHECK (role IN ('customer', 'manager', 'admin'));

SELECT CURRENT_TIMESTAMP;

SELECT current_database() AS database;

UPDATE ACCOUNTS
SET is_active = NOT is_active
WHERE id = 2
  AND cust_id = 3;


-- Add active column
ALTER TABLE USERS
ADD is_active BOOLEAN DEFAULT true;

UPDATE USERS
SET is_active = true
WHERE is_active IS NULL;
