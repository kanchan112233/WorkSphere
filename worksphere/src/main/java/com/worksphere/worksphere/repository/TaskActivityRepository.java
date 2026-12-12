
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.TaskActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskActivityRepository
        extends JpaRepository<TaskActivity, Long> {

    List<TaskActivity> findByCompanyIdAndTaskIdOrderByCreatedAtDesc(
            Long companyId,
            Long taskId
    );

    List<TaskActivity> findByCompanyIdAndTaskIdAndActivityTypeOrderByCreatedAtDesc(
            Long companyId,
            Long taskId,
            String activityType
    );

    // Latest 50 activities across a workspace
    List<TaskActivity> findTop50ByCompanyIdOrderByCreatedAtDesc(
            Long companyId
    );
}
