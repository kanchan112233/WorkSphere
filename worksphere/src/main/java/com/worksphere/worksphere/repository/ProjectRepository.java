
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.Project;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Get all projects belonging to a company.
    List<Project> findByCompanyId(Long companyId);

    // Get projects belonging to a company with a specific status.
    List<Project> findByCompanyIdAndStatus(
            Long companyId,
            String status
    );

    // Find a project using project ID and company ID.
    Optional<Project> findByIdAndCompanyId(
            Long projectId,
            Long companyId
    );

    // Check whether project key already exists in a company.
    boolean existsByCompanyIdAndProjectKey(
            Long companyId,
            String projectKey
    );

    // Lock project row while generating its next task number.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p FROM Project p
            WHERE p.id = :projectId
            AND p.company.id = :companyId
            """)
    Optional<Project> findByIdAndCompanyIdForUpdate(
            @Param("projectId") Long projectId,
            @Param("companyId") Long companyId
    );
}
