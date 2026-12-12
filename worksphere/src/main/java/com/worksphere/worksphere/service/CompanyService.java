
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.CompanyRegistrationRequest;
import com.worksphere.worksphere.dto.CompanyRegistrationResponse;
import com.worksphere.worksphere.dto.CompanyManagementResponse;
import com.worksphere.worksphere.dto.CompanyUpdateRequest;
import com.worksphere.worksphere.dto.WorkspaceResponse;

import com.worksphere.worksphere.exception.DuplicateResourceException;
import com.worksphere.worksphere.model.Company;
import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.model.CompanyMembership;

import com.worksphere.worksphere.repository.CompanyRepository;
import com.worksphere.worksphere.repository.UserRepository;
import com.worksphere.worksphere.repository.CompanyMembershipRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import com.worksphere.worksphere.model.CompanyRegistration;
import com.worksphere.worksphere.repository.CompanyRegistrationRepository;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final PasswordEncoder passwordEncoder;
    private final CompanyRegistrationRepository registrationRepository;

    // Existing public company registration
    @Transactional
    public java.util.Map<String, Object> registerCompany(CompanyRegistrationRequest request) {
        String slug = request.getSlug().trim().toLowerCase(Locale.ROOT);
        String email = request.getAdmin().getEmail().trim().toLowerCase(Locale.ROOT);
        if (companyRepository.existsBySlug(slug) || registrationRepository.existsBySlug(slug))
            throw new DuplicateResourceException("A company with this slug already exists");
        if (userRepository.existsByEmail(email) || registrationRepository.existsByEmail(email))
            throw new DuplicateResourceException("A user with this email already exists");
        CompanyRegistration r = new CompanyRegistration();
        r.setCompanyName(request.getName().trim()); r.setSlug(slug);
        r.setFirstName(request.getAdmin().getFirstName().trim());
        r.setLastName(request.getAdmin().getLastName().trim()); r.setEmail(email);
        r.setPasswordHash(passwordEncoder.encode(request.getAdmin().getPassword()));
        r.setStatus("PENDING");
        r = registrationRepository.save(r);
        return java.util.Map.of("requestId", r.getId(), "companyName", r.getCompanyName(), "status", r.getStatus(), "message", "Registration submitted. Waiting for Super Admin approval.");
    }

    @Transactional(readOnly = true)
    public List<java.util.Map<String,Object>> getRegistrationRequests() {
        return registrationRepository.findAllByOrderByCreatedAtDesc().stream().map(r -> {
            java.util.Map<String,Object> m = new java.util.LinkedHashMap<>();
            m.put("id",r.getId()); m.put("companyName",r.getCompanyName()); m.put("slug",r.getSlug());
            m.put("ownerName",r.getFirstName()+" "+r.getLastName()); m.put("email",r.getEmail());
            m.put("status",r.getStatus()); m.put("createdAt",r.getCreatedAt()); m.put("rejectionReason",r.getRejectionReason()); return m;
        }).toList();
    }

    @Transactional
    public CompanyRegistrationResponse reviewRegistration(Long requestId, boolean approve, String reason) {
        CompanyRegistration r = registrationRepository.findById(requestId).orElseThrow(() -> new RuntimeException("Registration request not found"));
        if (!"PENDING".equals(r.getStatus())) throw new IllegalArgumentException("This request has already been reviewed");
        if (!approve) { r.setStatus("REJECTED"); r.setRejectionReason(reason == null || reason.isBlank() ? "Request rejected by Super Admin" : reason.trim()); registrationRepository.save(r); return null; }
        if (companyRepository.existsBySlug(r.getSlug()) || userRepository.existsByEmail(r.getEmail())) throw new DuplicateResourceException("Company slug or owner email is already in use");
        Company c = new Company(); c.setName(r.getCompanyName()); c.setSlug(r.getSlug()); c.setStatus("ACTIVE"); c = companyRepository.save(c);
        User u = new User(); u.setFirstName(r.getFirstName()); u.setLastName(r.getLastName()); u.setEmail(r.getEmail()); u.setPasswordHash(r.getPasswordHash()); u = userRepository.save(u);
        CompanyMembership membership = new CompanyMembership(); membership.setCompany(c); membership.setUser(u); membership.setRole("COMPANY_ADMIN"); membership.setStatus("ACTIVE"); membershipRepository.save(membership);
        r.setStatus("APPROVED"); registrationRepository.save(r);
        return new CompanyRegistrationResponse(c.getId(),c.getName(),c.getSlug(),c.getStatus(),u.getId(),u.getFirstName()+" "+u.getLastName(),u.getEmail(),membership.getRole());
    }

    // Existing workspace selection
    @Transactional(readOnly = true)
    public List<WorkspaceResponse> getMyWorkspaces(String email) {

        User user = userRepository.findByEmail(
                email.trim().toLowerCase(Locale.ROOT)
        ).orElseThrow(() -> new RuntimeException("User not found"));

        return membershipRepository
                .findActiveWorkspacesByUserId(user.getId())
                .stream()
                .map(membership -> new WorkspaceResponse(
                        membership.getCompany().getId(),
                        membership.getCompany().getName(),
                        membership.getCompany().getSlug(),
                        membership.getRole()
                ))
                .toList();
    }

    // Super Admin: get all companies
    @Transactional(readOnly = true)
    public List<CompanyManagementResponse> getAllCompanies() {

        return companyRepository.findAll()
                .stream()
                .map(this::toCompanyResponse)
                .toList();
    }

    // Super Admin: get company by ID
    @Transactional(readOnly = true)
    public CompanyManagementResponse getCompanyById(Long companyId) {

        Company company = findCompany(companyId);

        return toCompanyResponse(company);
    }

    // Super Admin: update company
    @Transactional
    public CompanyManagementResponse updateCompany(
            Long companyId,
            CompanyUpdateRequest request) {

        Company company = findCompany(companyId);

        String slug = request.getSlug()
                .trim()
                .toLowerCase(Locale.ROOT);

        companyRepository.findBySlug(slug).ifPresent(existing -> {
            if (!existing.getId().equals(companyId)) {
                throw new DuplicateResourceException(
                        "A company with this slug already exists"
                );
            }
        });

        company.setName(request.getName().trim());
        company.setSlug(slug);

        Company updatedCompany = companyRepository.save(company);

        return toCompanyResponse(updatedCompany);
    }

    // Super Admin: activate or suspend company
    @Transactional
    public CompanyManagementResponse updateCompanyStatus(
            Long companyId,
            String status) {

        Company company = findCompany(companyId);

        String normalizedStatus = status.trim().toUpperCase(Locale.ROOT);

        if (!normalizedStatus.equals("ACTIVE")
                && !normalizedStatus.equals("SUSPENDED")) {
            throw new IllegalArgumentException(
                    "Status must be ACTIVE or SUSPENDED"
            );
        }

        company.setStatus(normalizedStatus);

        Company updatedCompany = companyRepository.save(company);

        return toCompanyResponse(updatedCompany);
    }

    // Find company or return error
    private Company findCompany(Long companyId) {

        return companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found with ID: " + companyId
                        )
                );
    }

    // Convert company entity into response DTO
    private CompanyManagementResponse toCompanyResponse(Company company) {

        long totalMembers = membershipRepository
                .countByCompanyIdAndRoleAndStatus(
                        company.getId(),
                        "COMPANY_ADMIN",
                        "ACTIVE"
                );

        return new CompanyManagementResponse(
                company.getId(),
                company.getName(),
                company.getSlug(),
                company.getStatus(),
                company.getCreatedAt(),
                totalMembers
        );
    }
}
