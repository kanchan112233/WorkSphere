
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.EmployeeRegistrationRequest;
import com.worksphere.worksphere.dto.EmployeeResponse;
import com.worksphere.worksphere.exception.DuplicateResourceException;
import com.worksphere.worksphere.model.Company;
import com.worksphere.worksphere.model.CompanyMembership;
import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.repository.CompanyMembershipRepository;
import com.worksphere.worksphere.repository.CompanyRepository;
import com.worksphere.worksphere.repository.UserRepository;
import com.worksphere.worksphere.security.CompanyContext;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final PasswordEncoder passwordEncoder;

    // REGISTER EMPLOYEE
    @Transactional
    public EmployeeResponse registerEmployee(
            EmployeeRegistrationRequest request) {

        Long companyId = CompanyContext.getCompanyId();

        checkAdminPermission();

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException(
                    "A user with this email already exists"
            );
        }

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found"
                ));

        User employee = new User();

        employee.setFirstName(request.getFirstName().trim());
        employee.setLastName(request.getLastName().trim());
        employee.setEmail(email);
        employee.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        employee.setPlatformRole("NONE");
        employee.setStatus("ACTIVE");

        User savedEmployee = userRepository.save(employee);

        CompanyMembership membership = new CompanyMembership();

        membership.setCompany(company);
        membership.setUser(savedEmployee);
        membership.setRole("EMPLOYEE");
        membership.setStatus("ACTIVE");

        CompanyMembership savedMembership =
                membershipRepository.save(membership);

        return mapToResponse(savedMembership);
    }

    // GET COMPANY EMPLOYEES AND MANAGERS

    // GET COMPANY EMPLOYEES AND MANAGERS
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getCompanyEmployees() {

        Long companyId = CompanyContext.getCompanyId();
        String role = CompanyContext.getRole();

        // Allow Company Admin and Manager to view employees.
        if (!"COMPANY_ADMIN".equals(role)
                && !"MANAGER".equals(role)) {

            throw new AccessDeniedException(
                    "Only Company Admin and Manager can view employees"
            );
        }

        return membershipRepository.findByCompanyId(companyId)
                .stream()
                .filter(membership ->
                        "ACTIVE".equals(membership.getStatus())
                                && "ACTIVE".equals(membership.getUser().getStatus())
                                && List.of("EMPLOYEE", "MANAGER")
                                .contains(membership.getRole()))
                .map(this::mapToResponse)
                .toList();
    }


    // UPDATE EMPLOYEE COMPANY ROLE
    @Transactional
    public EmployeeResponse updateEmployeeRole(
            Long userId,
            String newRole) {

        checkAdminPermission();

        Long companyId = CompanyContext.getCompanyId();

        if (newRole == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Company role is required"
            );
        }

        newRole = newRole.trim().toUpperCase(Locale.ROOT);

        if (!List.of(
                "COMPANY_ADMIN",
                "MANAGER",
                "EMPLOYEE"
        ).contains(newRole)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid company role"
            );
        }

        CompanyMembership membership =
                getCompanyMembership(companyId, userId);

        boolean removingActiveAdmin =
                "COMPANY_ADMIN".equals(membership.getRole())
                        && "ACTIVE".equals(membership.getStatus())
                        && !"COMPANY_ADMIN".equals(newRole);

        if (removingActiveAdmin) {
            ensureAnotherActiveAdminExists(companyId);
        }

        membership.setRole(newRole);

        return mapToResponse(membershipRepository.save(membership));
    }

    // UPDATE EMPLOYEE MEMBERSHIP STATUS
    @Transactional
    public EmployeeResponse updateEmployeeStatus(
            Long userId,
            String newStatus) {

        checkAdminPermission();

        Long companyId = CompanyContext.getCompanyId();

        if (newStatus == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Employee status is required"
            );
        }

        newStatus = newStatus.trim().toUpperCase(Locale.ROOT);

        if (!List.of("ACTIVE", "INACTIVE").contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid employee status"
            );
        }

        CompanyMembership membership =
                getCompanyMembership(companyId, userId);

        boolean deactivatingActiveAdmin =
                "COMPANY_ADMIN".equals(membership.getRole())
                        && "ACTIVE".equals(membership.getStatus())
                        && "INACTIVE".equals(newStatus);

        if (deactivatingActiveAdmin) {
            ensureAnotherActiveAdminExists(companyId);
        }

        membership.setStatus(newStatus);

        return mapToResponse(membershipRepository.save(membership));
    }

    // FIND MEMBERSHIP IN CURRENT COMPANY
    private CompanyMembership getCompanyMembership(
            Long companyId,
            Long userId) {

        return membershipRepository
                .findByCompanyIdAndUserId(companyId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee membership not found in this company"
                ));
    }

    // PREVENT REMOVING THE LAST ACTIVE COMPANY ADMIN
    private void ensureAnotherActiveAdminExists(Long companyId) {

        long activeAdmins =
                membershipRepository.countByCompanyIdAndRoleAndStatus(
                        companyId,
                        "COMPANY_ADMIN",
                        "ACTIVE"
                );

        if (activeAdmins <= 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot remove or deactivate the last active company admin"
            );
        }
    }

    // COMPANY ADMIN PERMISSION
    private void checkAdminPermission() {

        String role = CompanyContext.getRole();

        if (!"COMPANY_ADMIN".equals(role)) {
            throw new AccessDeniedException(
                    "Only Company Admin can perform this action"
            );
        }
    }

    // ENTITY TO RESPONSE DTO
    private EmployeeResponse mapToResponse(
            CompanyMembership membership) {

        User user = membership.getUser();

        return new EmployeeResponse(
                user.getId(),
                membership.getCompany().getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                membership.getRole(),
                membership.getStatus(),
                membership.getCreatedAt()
        );
    }
}
