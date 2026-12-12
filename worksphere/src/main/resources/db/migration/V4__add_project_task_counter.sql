ALTER TABLE projects
    ADD COLUMN next_task_number BIGINT NOT NULL DEFAULT 1;

-- Start each project's counter after its highest existing task number.
UPDATE projects p
SET next_task_number = COALESCE(
        (
            SELECT MAX(
                           CAST(SUBSTRING_INDEX(t.task_key, '-', -1) AS UNSIGNED)
                   ) + 1
            FROM tasks t
            WHERE t.project_id = p.id
              AND t.company_id = p.company_id
        ),
        1
                       );