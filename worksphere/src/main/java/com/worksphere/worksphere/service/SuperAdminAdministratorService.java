
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.CreateAdministratorRequest;
import com.worksphere.worksphere.dto.SuperAdminAdministratorResponse;
import com.worksphere.worksphere.model.Company;
import com.worksphere.worksphere.model.CompanyMembership;
import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.repository.CompanyMembershipRepository;
import com.worksphere.worksphere.repository.CompanyRepository;
import com.worksphere.worksphere.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SuperAdminAdministratorService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<SuperAdminAdministratorResponse> getAllAdministrators() {

        return membershipRepository.findByRole("COMPANY_ADMIN")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SuperAdminAdministratorResponse createAdministrator(
            CreateAdministratorRequest request) {

        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setFirstName(request.getFirstName().trim());
                    newUser.setLastName(request.getLastName().trim());
                    newUser.setEmail(email);
                    newUser.setPasswordHash(
                            passwordEncoder.encode(request.getPassword()));
                    newUser.setPlatformRole("NONE");
                    newUser.setStatus("ACTIVE");

                    return userRepository.save(newUser);
                });

        if (!"ACTIVE".equals(user.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This user account is inactive");
        }

        if (membershipRepository.existsByCompanyIdAndUserId(
                company.getId(), user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This user already belongs to this company");
        }

        CompanyMembership membership = new CompanyMembership();
        membership.setCompany(company);
        membership.setUser(user);
        membership.setRole("COMPANY_ADMIN");
        membership.setStatus("ACTIVE");

        return toResponse(membershipRepository.save(membership));
    }

    @Transactional
    public SuperAdminAdministratorResponse updateRole(
            Long membershipId, String role) {

        CompanyMembership membership = findMembership(membershipId);

        membership.setRole(role);

        return toResponse(membershipRepository.save(membership));
    }

    @Transactional
    public SuperAdminAdministratorResponse updateStatus(
            Long membershipId, String status) {

        CompanyMembership membership = findMembership(membershipId);

        membership.setStatus(status);

        return toResponse(membershipRepository.save(membership));
    }

    private CompanyMembership findMembership(Long id) {
        return membershipRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Administrator membership not found"));
    }

    private SuperAdminAdministratorResponse toResponse(
            CompanyMembership membership) {

        User user = membership.getUser();
        Company company = membership.getCompany();

        return new SuperAdminAdministratorResponse(
                membership.getId(),
                user.getId(),
                company.getId(),
                user.getFirstName() + " " + user.getLastName(),
                user.getEmail(),
                company.getName(),
                membership.getRole(),
                membership.getStatus()
        );
    }
}
