
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.CompanyMembership;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CompanyMembershipRepository
        extends JpaRepository<CompanyMembership, Long> {

    // Find membership and fetch company in the same query
    @Query("""
            SELECT cm
            FROM CompanyMembership cm
            JOIN FETCH cm.company
            WHERE cm.company.id = :companyId
            AND cm.user.id = :userId
            """)
    Optional<CompanyMembership> findByCompanyIdAndUserId(
            @Param("companyId") Long companyId,
            @Param("userId") Long userId
    );

    // Find all memberships of a company
    List<CompanyMembership> findByCompanyId(Long companyId);

    // Find all memberships of a user
    List<CompanyMembership> findByUserId(Long userId);

    // Check whether a user belongs to a company
    boolean existsByCompanyIdAndUserId(
            Long companyId,
            Long userId
    );

    // Find active workspaces of a user
    @Query("""
            SELECT cm
            FROM CompanyMembership cm
            JOIN FETCH cm.company
            WHERE cm.user.id = :userId
            AND cm.status = 'ACTIVE'
            AND cm.company.status = 'ACTIVE'
            """)
    List<CompanyMembership> findActiveWorkspacesByUserId(
            @Param("userId") Long userId
    );

    // Count company memberships by role and status
    long countByCompanyIdAndRoleAndStatus(
            Long companyId,
            String role,
            String status
    );

    // Find memberships by role
    List<CompanyMembership> findByRole(String role);

}
