
CREATE TABLE company_registration_requests (
                                               id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                                               company_name VARCHAR(150) NOT NULL,
                                               slug VARCHAR(100) NOT NULL UNIQUE,
                                               first_name VARCHAR(100) NOT NULL,
                                               last_name VARCHAR(100) NOT NULL,
                                               email VARCHAR(254) NOT NULL UNIQUE,
                                               password_hash VARCHAR(255) NOT NULL,
                                               status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
                                               rejection_reason VARCHAR(500),
                                               created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                                               INDEX idx_company_registration_status(status)
);
