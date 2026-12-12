
-- ==========================================
-- WORKSPHERE V1: IDENTITY AND COMPANY TABLES
-- ==========================================

-- 1. COMPANIES TABLE
CREATE TABLE companies (
                           id BIGINT NOT NULL AUTO_INCREMENT,
                           name VARCHAR(150) NOT NULL,
                           slug VARCHAR(100) NOT NULL,
                           status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

                           created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                           updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),

                           PRIMARY KEY (id),
                           CONSTRAINT uk_companies_slug UNIQUE (slug),
                           CONSTRAINT chk_companies_status
                               CHECK (status IN ('ACTIVE', 'SUSPENDED', 'INACTIVE'))
);

-- 2. USERS TABLE
CREATE TABLE users (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       first_name VARCHAR(100) NOT NULL,
                       last_name VARCHAR(100) NOT NULL,
                       email VARCHAR(254) NOT NULL,
                       password_hash VARCHAR(255) NOT NULL,
                       platform_role VARCHAR(30) NOT NULL DEFAULT 'NONE',
                       status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

                       created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                       updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),

                       PRIMARY KEY (id),
                       CONSTRAINT uk_users_email UNIQUE (email),
                       CONSTRAINT chk_users_platform_role
                           CHECK (platform_role IN ('NONE', 'SUPER_ADMIN')),
                       CONSTRAINT chk_users_status
                           CHECK (status IN ('ACTIVE', 'INACTIVE', 'LOCKED'))
);

-- 3. COMPANY MEMBERSHIPS TABLE
CREATE TABLE company_memberships (
                                     id BIGINT NOT NULL AUTO_INCREMENT,
                                     company_id BIGINT NOT NULL,
                                     user_id BIGINT NOT NULL,
                                     role VARCHAR(30) NOT NULL,
                                     status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

                                     created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                                     updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),

                                     PRIMARY KEY (id),

                                     CONSTRAINT uk_membership_company_user
                                         UNIQUE (company_id, user_id),

                                     CONSTRAINT fk_membership_company
                                         FOREIGN KEY (company_id) REFERENCES companies(id),

                                     CONSTRAINT fk_membership_user
                                         FOREIGN KEY (user_id) REFERENCES users(id),

                                     CONSTRAINT chk_membership_role
                                         CHECK (role IN ('COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE')),

                                     CONSTRAINT chk_membership_status
                                         CHECK (status IN ('ACTIVE', 'INACTIVE', 'INVITED')),

                                     INDEX idx_membership_user (user_id),
                                     INDEX idx_membership_company_role (company_id, role)
);
