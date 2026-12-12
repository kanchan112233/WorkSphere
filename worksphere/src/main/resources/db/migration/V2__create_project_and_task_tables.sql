
-- ==========================================
-- PROJECTS TABLE
-- ==========================================
-- Stores company projects
CREATE TABLE projects (
                          id BIGINT AUTO_INCREMENT PRIMARY KEY,

                          company_id BIGINT NOT NULL,

                          name VARCHAR(150) NOT NULL,

                          project_key VARCHAR(20) NOT NULL,

                          description TEXT,

                          status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

                          created_by BIGINT NOT NULL,

                          created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

                          updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),

                          CONSTRAINT fk_project_company
                              FOREIGN KEY (company_id) REFERENCES companies(id),

                          CONSTRAINT fk_project_creator
                              FOREIGN KEY (created_by) REFERENCES users(id),

                          CONSTRAINT uk_project_company_key
                              UNIQUE (company_id, project_key),

                          CONSTRAINT chk_project_status
                              CHECK (status IN ('ACTIVE', 'ARCHIVED')),

                          INDEX idx_project_company (company_id),
                          INDEX idx_project_creator (created_by)
);


-- ==========================================
-- PROJECT MEMBERS TABLE
-- ==========================================
-- Assigns users to projects
CREATE TABLE project_members (
                                 id BIGINT AUTO_INCREMENT PRIMARY KEY,

                                 project_id BIGINT NOT NULL,

                                 user_id BIGINT NOT NULL,

                                 role VARCHAR(30) NOT NULL DEFAULT 'PROJECT_MEMBER',

                                 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

                                 CONSTRAINT fk_project_member_project
                                     FOREIGN KEY (project_id) REFERENCES projects(id),

                                 CONSTRAINT fk_project_member_user
                                     FOREIGN KEY (user_id) REFERENCES users(id),

                                 CONSTRAINT uk_project_member
                                     UNIQUE (project_id, user_id),

                                 CONSTRAINT chk_project_member_role
                                     CHECK (role IN ('PROJECT_LEAD', 'PROJECT_MEMBER')),

                                 INDEX idx_project_member_user (user_id)
);


-- ==========================================
-- TASKS TABLE
-- ==========================================
-- Stores project tasks and assignments
CREATE TABLE tasks (
                       id BIGINT AUTO_INCREMENT PRIMARY KEY,

                       company_id BIGINT NOT NULL,

                       project_id BIGINT NOT NULL,

                       title VARCHAR(200) NOT NULL,

                       description TEXT,

                       task_key VARCHAR(30) NOT NULL,

                       status VARCHAR(30) NOT NULL DEFAULT 'TODO',

                       priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',

                       assignee_id BIGINT NULL,

                       reporter_id BIGINT NOT NULL,

                       due_date DATE NULL,

                       created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

                       updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),

                       CONSTRAINT fk_task_company
                           FOREIGN KEY (company_id) REFERENCES companies(id),

                       CONSTRAINT fk_task_project
                           FOREIGN KEY (project_id) REFERENCES projects(id),

                       CONSTRAINT fk_task_assignee
                           FOREIGN KEY (assignee_id) REFERENCES users(id),

                       CONSTRAINT fk_task_reporter
                           FOREIGN KEY (reporter_id) REFERENCES users(id),

                       CONSTRAINT uk_task_company_key
                           UNIQUE (company_id, task_key),

                       CONSTRAINT chk_task_status
                           CHECK (
                               status IN (
                                          'TODO',
                                          'IN_PROGRESS',
                                          'IN_REVIEW',
                                          'DONE'
                                   )
                               ),

                       CONSTRAINT chk_task_priority
                           CHECK (
                               priority IN (
                                            'LOW',
                                            'MEDIUM',
                                            'HIGH',
                                            'URGENT'
                                   )
                               ),

                       INDEX idx_task_company_project (company_id, project_id),
                       INDEX idx_task_assignee (assignee_id),
                       INDEX idx_task_status (company_id, status)
);
