
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.Project;
import com.worksphere.worksphere.model.ProjectMember;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectMemberRepository
        extends JpaRepository<ProjectMember, Long> {

    @EntityGraph(attributePaths = {"user"})
    List<ProjectMember> findByProjectId(Long projectId);

    Optional<ProjectMember> findByProjectIdAndUserId(
            Long projectId,
            Long userId
    );

    boolean existsByProjectIdAndUserId(
            Long projectId,
            Long userId
    );

    // Check whether user has a specific project role
    boolean existsByProjectIdAndUserIdAndRoleIn(
            Long projectId,
            Long userId,
            List<String> roles
    );

    @Query("""
            SELECT DISTINCT pm.project
            FROM ProjectMember pm
            WHERE pm.user.id = :userId
            AND pm.project.company.id = :companyId
            ORDER BY pm.project.createdAt DESC
            """)
    List<Project> findProjectsByUserIdAndCompanyId(
            @Param("userId") Long userId,
            @Param("companyId") Long companyId
    );

    @Query("""
        SELECT DISTINCT pm
        FROM ProjectMember pm
        JOIN FETCH pm.user u
        JOIN FETCH pm.project p
        WHERE p.company.id = :companyId
        AND p.status = 'ACTIVE'
        AND u.status = 'ACTIVE'
        AND u.id <> :userId
        AND p.id IN (
            SELECT myMember.project.id
            FROM ProjectMember myMember
            WHERE myMember.user.id = :userId
            AND myMember.project.company.id = :companyId
        )
        AND EXISTS (
            SELECT cm.id
            FROM CompanyMembership cm
            WHERE cm.user.id = u.id
            AND cm.company.id = :companyId
            AND cm.status = 'ACTIVE'
        )
        ORDER BY p.name ASC
        """)
    List<ProjectMember> findTeamMembersByUserIdAndCompanyId(
            @Param("userId") Long userId,
            @Param("companyId") Long companyId
    );

}
