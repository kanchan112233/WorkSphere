
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByCompanyIdAndProjectIdOrderByCreatedAtDesc(
            Long companyId,
            Long projectId    );

    Optional<Task> findByIdAndCompanyIdAndProjectId(
            Long taskId,
            Long companyId,
            Long projectId
    );

    long countByCompanyIdAndProjectId(
            Long companyId,
            Long projectId
    );

    List<Task> findByCompanyIdAndProjectIdAndAssigneeIdOrderByCreatedAtDesc(
            Long companyId,
            Long projectId,
            Long assigneeId
    );
}
