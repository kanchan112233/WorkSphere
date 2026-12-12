CREATE TABLE task_activities (
                                 id BIGINT AUTO_INCREMENT PRIMARY KEY,

                                 company_id BIGINT NOT NULL,
                                 task_id BIGINT NOT NULL,
                                 user_id BIGINT NOT NULL,

                                 activity_type VARCHAR(30) NOT NULL,
                                 message TEXT,

                                 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

                                 CONSTRAINT fk_activity_company
                                     FOREIGN KEY (company_id) REFERENCES companies(id),

                                 CONSTRAINT fk_activity_task
                                     FOREIGN KEY (task_id) REFERENCES tasks(id)
                                         ON DELETE CASCADE,

                                 CONSTRAINT fk_activity_user
                                     FOREIGN KEY (user_id) REFERENCES users(id),

                                 INDEX idx_activity_task (task_id, created_at),
                                 INDEX idx_activity_company (company_id)
);