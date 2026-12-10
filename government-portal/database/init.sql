CREATE TABLE CITIZENS
(
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(255)        NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password      VARCHAR(255)        NOT NULL,
    role          VARCHAR(255)        NOT NULL CHECK ( role IN ('user', 'government') )
);


CREATE TABLE DOCUMENTS
(
    id              SERIAL PRIMARY KEY,
    citizen_id      INT REFERENCES citizens (id),
    document_type   VARCHAR(20) CHECK ( document_type IN ('aadhaar', 'pan', 'license', 'tax', 'passport') ),
    document_number VARCHAR(20) UNIQUE ,
    document_data   JSONB       NOT NULL DEFAULT '{}'::jsonb,
    status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK ( status IN ('active', 'suspended', 'expired') ),
    issued_date     DATE,
    expiry_date     DATE
);

CREATE TABLE JOB_TYPES
(
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    priority    INT          NOT NULL CHECK ( priority BETWEEN 1 AND 10 ),
    description TEXT,
    is_active   BOOLEAN DEFAULT TRUE
);

CREATE TABLE JOBS
(
    id           SERIAL PRIMARY KEY,
    citizen_id   INT REFERENCES CITIZENS (id),
    document_id  INT REFERENCES DOCUMENTS (id),
    job_type_id  INT REFERENCES JOB_TYPES (id),
    job_data     JSONB        NOT NULL DEFAULT '{}'::jsonb,
    status       VARCHAR(255) NOT NULL DEFAULT 'pending' CHECK ( status IN ('pending', 'in_process', 'failed', 'completed') ),
    attempts     INTEGER      NOT NULL DEFAULT 0,
    max_attempts INTEGER      NOT NULL DEFAULT 3,
    last_error   VARCHAR(255),
    created_at   TIMESTAMP             DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP             DEFAULT CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO CITIZENS
(name, email, password, role)
VALUES
('Harsh Vagadiya', 'harsh.vagadiya@gmail.com', 'harsh@123', 'user'),
('Yash Gamdha', 'yash.gamdha@gmail.com', 'yash@123','user'),
('Rixit Dobariya', 'rixit.dobariya@gmail.com', 'rixit@123','user'),
('Smit Udani', 'smit.udani@gmail.com', 'smit@123','user');

INSERT INTO JOB_TYPES
(name, priority, description)
VALUES
    ('tax_filing', 1, 'Mark tax status paid after complete process of transaction'),
    ('aadhaar_name_change', 4, 'Update the cardholder''s full name on the Aadhaar record.'),
    ('aadhaar_address_change', 2, 'Update the residential address on the Aadhaar record.'),
    ('pan_details_change', 3, 'Update personal details on the PAN record.');


-- Aadhaar Details
INSERT INTO DOCUMENTS
(citizen_id, document_type, document_number, document_data, issued_date, expiry_date)
VALUES
(1, 'aadhaar', '4321 5678 0987 4567', '{
    "fullName": "Harsh Vagadiya",
    "dob": "01/01/2004",
    "address": "4-University road, Rajkot"
}'::jsonb, NOW()::DATE, NULL),

(2, 'aadhaar', '5983 5678 0987 4567', '{
  "fullName": "Yash Gamdha",
  "dob": "06/07/2004",
  "address": "2-Ring road, Rajkot"
}'::jsonb, NOW()::DATE, NULL),

(3, 'aadhaar', '9087 5678 0987 4567', '{
    "fullName": "Rixit Dobariya",
    "dob": "11/03/2004",
    "address": "Race course road, Rajkot"
}'::jsonb, NOW()::DATE, NULL),

(4, 'aadhaar', '6834 5678 0987 4567', '{
    "fullName": "Smit Udani",
    "dob": "19/08/2004",
    "address": "Harighawa road, Rajkot"
}'::jsonb, NOW()::DATE, NULL);


-- PAN Details
INSERT INTO DOCUMENTS
(citizen_id, document_type, document_number, document_data, issued_date, expiry_date)
VALUES
(1, 'pan', 'ASDFG2345I', '{
    "fullName": "Harsh Vagadiya",
    "dob": "11/03/2004",
    "parentName": "XYZbhai Vagadiya"
}'::jsonb, NOW()::DATE, NULL),

(2, 'pan', 'RZNKO4567P', '{
  "fullName": "Yash Gamdha",
  "dob": "11/03/2004",
  "parentName": "PQRbhai Gamdha"
}'::jsonb, NOW()::DATE, NULL),

(3, 'pan', 'OKMLI6893J', '{
  "fullName": "Rixit Dobariya",
  "dob": "11/03/2004",
  "parentName": "ABCbhai Dobariya"
}'::jsonb, NOW()::DATE, NULL),

(4, 'pan', 'MKLVH5178L', '{
  "fullName": "Smit Udani",
  "dob": "11/03/2004",
  "parentName": "ASDFbhai Udani"
}'::jsonb, NOW()::DATE, NULL);


-- Tax Details
INSERT INTO DOCUMENTS
(citizen_id, document_type, document_number, document_data, issued_date, expiry_date)
VALUES
    (1, 'tax', '432105678009874567', '{
      "fullName": "Harsh Vagadiya",
      "dob": "01/01/2004",
      "financial-year": "2023-24",
      "percentage": "7%",
      "status": "pending"
    }'::jsonb, NOW()::DATE, NULL),

    (2, 'tax', '598335678909874567', '{
      "fullName": "Yash Gamdha",
      "dob": "06/07/2004",
      "financial-year": "2023-24",
      "percentage": "7%",
      "status": "paid"
    }'::jsonb, NOW()::DATE, NULL),

    (3, 'tax', '908705678109874567', '{
      "fullName": "Rixit Dobariya",
      "dob": "11/03/2004",
      "financial-year": "2023-24",
      "percentage": "7%",
      "status": "paid"
    }'::jsonb, NOW()::DATE, NULL),

    (4, 'tax', '683435678109874567', '{
      "fullName": "Smit Udani",
      "dob": "19/08/2004",
      "financial-year": "2023-24",
      "percentage": "7%",
      "status": "pending"
    }'::jsonb, NOW()::DATE, NULL);



INSERT INTO JOBS
(citizen_id, document_id, job_type_id, job_data)
VALUES
(3, 3, 1, '{
      "fullName": "Rixitbhai Dobariya"
}'::jsonb),

(2, 6, 3, '{
  "fullName": "Yash Gamdha",
  "dob": "06/07/2004",
  "parentName": "PQRbhai Gamdha"
}'::jsonb),

(4, 12, 4, '{
    "status": "paid"
}'::jsonb),

(1, 1, 2, '{
    "address": "Indira circle, Rajkot"
}'::jsonb),

(2, 2, 1, '{
    "fullName": "Yash Gandhha"
}'::jsonb),

(3, 3, 2, '{
  "address": "Jamnagar road, Rajkot"
}'::jsonb),

(4, 4, 1, '{
  "fullName": "Smeet Udani"
}'::jsonb);


-- Retrieve table data
SELECT * FROM CITIZENS;
SELECT * FROM JOB_TYPES;
SELECT * FROM DOCUMENTS;
SELECT * FROM JOBS;


-- Alter tables
ALTER TABLE JOBS
ADD locked_at TIMESTAMP DEFAULT NULL;

ALTER TABLE JOBS
ADD expires_at TIMESTAMP DEFAULT NULL;

ALTER TABLE JOBS
ADD locked_by VARCHAR(100) NULL;


-- Active console for test any query
SELECT j.*, jt.priority, jt.name as type, jt.is_active
FROM JOBS j
JOIN JOB_TYPES jt
ON jt.id = j.job_type_id
WHERE status = 'pending'
ORDER BY j.id , jt.priority;

UPDATE JOBS
SET status = 'pending', locked_at = NULL, expires_at = NULL
WHERE status = 'in_process' AND expires_at < CURRENT_TIMESTAMP;

SELECT NOW(), expires_at
FROM JOBS;

(SELECT j.*, jt.priority
FROM JOBS j
         JOIN JOB_TYPES jt
              ON jt.id = j.job_type_id
WHERE jt.is_active = true
ORDER BY jt.priority, j.id
LIMIT FLOOR((4)*0.8))
UNION
(SELECT j.*, jt.priority
FROM JOBS j
         JOIN JOB_TYPES jt
              ON jt.id = j.job_type_id
WHERE jt.is_active = true
ORDER BY j.id
LIMIT CEIL((4)*0.2));


SELECT (EXTRACT(EPOCH FROM (NOW() - created_at))/60)
FROM JOBS;

SELECT jt.name, jt.priority, jt.priority - (EXTRACT(EPOCH FROM (NOW() - j.created_at))/60) AS new_prior, (EXTRACT(EPOCH FROM (NOW() - j.created_at))/60) AS wait
FROM JOBS j
JOIN JOB_TYPES jt
ON j.job_type_id = jt.id
ORDER BY new_prior;

-- DOCUMENT TYPES:
-- PAN
-- 1. PAN Number
-- 2. Full Name
-- 3. Father's Name
-- 4. Date of Birth

-- AADHAAR
-- 1. Aadhaar Number
-- 2. Full Name
-- 3. Date of Birth (DOB)
-- 4. Gender
-- 5. Residential Address

-- PASSPORT
-- 1. Passport Type: Usually P (Personal / Ordinary), D (Diplomatic), or S (Official).
-- 2. Country Code: IND for India.
-- 3. Passport Number
-- 4. Surname
-- 5. Given Name(s)
-- 6. Nationality: INDIAN.
-- 7. Sex / Gender: M, F, or X.
-- 8. Date of Birth (DOB)
-- 9. Place of Birth: City/Town and State (or Country, if born abroad).
-- 10. Place of Issue: The Regional Passport Office (RPO) city (e.g., Ahmedabad, Mumbai).
-- 11. Date of Issue & Date of Expiry: Printed in DD/MM/YYYY format (standard validity is 10 years for adults, 5 years for minors).