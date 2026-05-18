-- ================================================================
-- SEHIS — Smart Emergency Health Identity System
-- MySQL Database Schema
-- ================================================================
-- Run this file once to set up the entire database.
-- Command: mysql -u root -p < schema.sql
-- ================================================================

CREATE DATABASE IF NOT EXISTS sehis_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sehis_db;

-- ----------------------------------------------------------------
-- TABLE: users
-- Stores login credentials and personal profile for every user.
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT           NOT NULL AUTO_INCREMENT,
  health_id     VARCHAR(20)   NOT NULL UNIQUE,          -- e.g. USR-2024-0047
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(180)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,                 -- bcrypt hash
  role          ENUM('patient','doctor','admin','responder','hospital')
                              NOT NULL DEFAULT 'patient',
  phone         VARCHAR(20),
  dob           DATE,
  gender        ENUM('Male','Female','Other','Prefer not to say'),
  address       TEXT,
  is_active     TINYINT(1)    NOT NULL DEFAULT 1,

  -- Email verification
  email_verified           TINYINT(1)   NOT NULL DEFAULT 0,
  email_verification_token VARCHAR(128) NULL     UNIQUE,
  token_expiry             DATETIME     NULL,

  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_email    (email),
  INDEX idx_health_id(health_id),
  INDEX idx_role     (role)
) ENGINE=InnoDB;


-- ----------------------------------------------------------------
-- TABLE: medical_data
-- One row per user; stores all health information.
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medical_data (
  id                   INT          NOT NULL AUTO_INCREMENT,
  user_id              INT          NOT NULL UNIQUE,    -- 1-to-1 with users
  blood_group          VARCHAR(5),                      -- A+, B-, O+, AB+, etc.
  height_cm            DECIMAL(5,1),
  weight_kg            DECIMAL(5,1),
  allergies            TEXT,                            -- JSON array string
  chronic_diseases     TEXT,                            -- JSON array string
  current_medications  TEXT,                            -- JSON array string
  past_surgeries       TEXT,                            -- JSON array string
  vaccinations         TEXT,                            -- JSON array string
  organ_donor          TINYINT(1)   NOT NULL DEFAULT 0,
  smoking_status       ENUM('Non-smoker','Occasional','Regular','Ex-smoker')
                                    DEFAULT 'Non-smoker',
  alcohol_use          ENUM('None','Occasional','Moderate','Regular')
                                    DEFAULT 'None',
  doctor_name          VARCHAR(120),
  doctor_phone         VARCHAR(20),
  hospital_name        VARCHAR(180),
  insurance_provider   VARCHAR(120),
  policy_number        VARCHAR(60),
  last_updated         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                    ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_medical_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX idx_blood_group (blood_group)
) ENGINE=InnoDB;


-- ----------------------------------------------------------------
-- TABLE: emergency_contacts
-- Each user can have multiple emergency contacts (family, doctor).
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id           INT          NOT NULL AUTO_INCREMENT,
  user_id      INT          NOT NULL,
  contact_name VARCHAR(120) NOT NULL,
  phone        VARCHAR(20)  NOT NULL,
  relationship VARCHAR(60),                             -- e.g. "Spouse", "Parent"
  is_primary   TINYINT(1)   NOT NULL DEFAULT 0,         -- mark one as primary
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_contact_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX idx_contact_user (user_id)
) ENGINE=InnoDB;


-- ----------------------------------------------------------------
-- TABLE: emergency_access_log
-- Tracks every time a doctor / responder views a patient's card.
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_access_log (
  id            INT          NOT NULL AUTO_INCREMENT,
  patient_id    INT          NOT NULL,
  accessed_by   INT,                                    -- NULL = anonymous QR scan
  accessor_role VARCHAR(20),
  access_method ENUM('pin','qr_scan','admin')           NOT NULL DEFAULT 'pin',
  ip_address    VARCHAR(45),
  accessed_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_log_patient
    FOREIGN KEY (patient_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_log_patient (patient_id),
  INDEX idx_log_time    (accessed_at)
) ENGINE=InnoDB;


-- ----------------------------------------------------------------
-- TABLE: notifications
-- System notifications per user (can be role-targeted).
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id         INT          NOT NULL AUTO_INCREMENT,
  user_id    INT          NOT NULL,
  type       ENUM('alert','update','access','system') NOT NULL DEFAULT 'system',
  title      VARCHAR(180) NOT NULL,
  body       TEXT,
  is_read    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_notif_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_notif_user   (user_id),
  INDEX idx_notif_unread (user_id, is_read)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------
-- TABLE: emergency_cases
-- Stores live emergency requests and responder tracking
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_cases (

  id INT NOT NULL AUTO_INCREMENT,

  patient_id INT NOT NULL,

  responder_id INT NULL,

  status ENUM(
    'pending',
    'accepted',
    'on_the_way',
    'resolved',
    'cancelled'
  ) DEFAULT 'pending',

  latitude VARCHAR(50),

  longitude VARCHAR(50),

  emergency_type VARCHAR(120),

  notes TEXT,

  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),

  CONSTRAINT fk_emergency_patient
    FOREIGN KEY (patient_id)
    REFERENCES users(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_emergency_responder
    FOREIGN KEY (responder_id)
    REFERENCES users(id)
    ON DELETE SET NULL,

  INDEX idx_emergency_patient (patient_id),
  INDEX idx_emergency_status (status),
  INDEX idx_emergency_created (created_at)

) ENGINE=InnoDB;
-- ================================================================
-- SEED DATA — Demo accounts (passwords are bcrypt hashed)
-- Plain passwords: password123 / doctor123 / admin123 / resp123 / hosp123
-- Generate real hashes with: python -c "from bcrypt import hashpw,gensalt; print(hashpw(b'password123',gensalt()).decode())"
-- For now using placeholder hashes — replace before production.
-- ================================================================

INSERT INTO users (health_id, name, email, password_hash, role, phone, dob, gender, address, email_verified)
VALUES
  ('USR-2024-0047','Arjun Sharma',   'arjun.sharma@email.com', '$2b$12$PLACEHOLDER_PATIENT',  'patient',   '+91 98765 43210', '1995-04-12', 'Male',   '42, Narmada Colony, Bhopal, MP 462003', 1),
  ('DOC-2024-0001','Dr. Meera Joshi','doctor@sehis.com',       '$2b$12$PLACEHOLDER_DOCTOR',   'doctor',    '+91 97654 32109', '1980-07-22', 'Female', 'Apollo Hospital, Bhopal',               1),
  ('ADM-2024-0001','Admin User',     'admin@sehis.com',        '$2b$12$PLACEHOLDER_ADMIN',    'admin',     '+91 70000 00001', '1990-01-01', 'Male',   'SEHIS HQ, Bhopal',                      1),
  ('RSP-2024-0001','Ravi Kumar',     'responder@sehis.com',    '$2b$12$PLACEHOLDER_RESP',     'responder', '+91 94444 55555', '1992-03-15', 'Male',   'City Ambulance Station, Bhopal',        1),
  ('HSP-2024-0001','Apollo Hospital','hospital@sehis.com',     '$2b$12$PLACEHOLDER_HOSP',     'hospital',  '+91 75500 00001', '2000-01-01', 'Other',  'Apollo Hospital, Bhopal',               1);


INSERT INTO medical_data
  (user_id, blood_group, height_cm, weight_kg, allergies, chronic_diseases,
   current_medications, past_surgeries, vaccinations, organ_donor,
   smoking_status, alcohol_use, doctor_name, doctor_phone, hospital_name,
   insurance_provider, policy_number)
SELECT
  id,
  'B+', 175.0, 72.0,
  '["Penicillin","Pollen","Dust Mites"]',
  '["Mild Asthma"]',
  '["Salbutamol Inhaler (as needed)","Cetirizine 10mg (seasonal)"]',
  '["Appendectomy (2018)"]',
  '["COVID-19 (Covishield)","Hepatitis B","Typhoid"]',
  1, 'Non-smoker', 'Occasional',
  'Dr. Meera Joshi', '+91 97654 32109', 'Apollo Hospital, Bhopal',
  'Star Health Insurance', 'SH-2024-78432'
FROM users WHERE email = 'arjun.sharma@email.com';


INSERT INTO emergency_contacts (user_id, contact_name, phone, relationship, is_primary)
SELECT id, 'Priya Sharma', '+91 98765 11111', 'Spouse', 1
FROM users WHERE email = 'arjun.sharma@email.com';


-- ================================================================
-- MIGRATION: Add email verification columns to existing databases
-- Run this block ONLY if your users table already exists
-- and does NOT have these columns yet.
-- Safe to run multiple times — uses IF NOT EXISTS logic.
-- ================================================================

-- Add email_verified column if missing
SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME   = 'users'
    AND COLUMN_NAME  = 'email_verified'
);
SET @sql = IF(@col_exists = 0,
  'ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER is_active',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Add email_verification_token column if missing
SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME   = 'users'
    AND COLUMN_NAME  = 'email_verification_token'
);
SET @sql = IF(@col_exists = 0,
  'ALTER TABLE users ADD COLUMN email_verification_token VARCHAR(128) NULL UNIQUE AFTER email_verified',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Add token_expiry column if missing
SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME   = 'users'
    AND COLUMN_NAME  = 'token_expiry'
);
SET @sql = IF(@col_exists = 0,
  'ALTER TABLE users ADD COLUMN token_expiry DATETIME NULL AFTER email_verification_token',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Mark all existing users as verified (they were created before this feature)
UPDATE users SET email_verified = 1 WHERE email_verified = 0;
