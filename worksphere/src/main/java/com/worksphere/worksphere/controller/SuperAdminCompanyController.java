
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.CompanyRegistrationRequest;
import com.worksphere.worksphere.dto.CompanyRegistrationResponse;
import com.worksphere.worksphere.dto.CompanyManagementResponse;
import com.worksphere.worksphere.dto.CompanyUpdateRequest;
import com.worksphere.worksphere.dto.CompanyStatusRequest;

import com.worksphere.worksphere.service.CompanyService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/super-admin/companies")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class SuperAdminCompanyController {

    private final CompanyService companyService;

    // View all company registration requests
    @GetMapping("/requests")
    public List<Map<String, Object>> getRegistrationRequests() {
        return companyService.getRegistrationRequests();
    }

    // Approve company registration
    @PostMapping("/requests/{id}/approve")
    public Map<String, Object> approveRegistration(
            @PathVariable Long id) {

        CompanyRegistrationResponse response =
                companyService.reviewRegistration(id, true, null);

        return Map.of(
                "message", "Company approved successfully",
                "company", response
        );
    }

    // Reject company registration
    @PostMapping("/requests/{id}/reject")
    public Map<String, Object> rejectRegistration(
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {

        companyService.reviewRegistration(id, false, reason);

        return Map.of(
                "message", "Company registration rejected successfully"
        );
    }

    // Create a registration request from the platform management page
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createCompany(
            @Valid @RequestBody CompanyRegistrationRequest request) {

        return companyService.registerCompany(request);
    }

    // Get all approved companies
    @GetMapping
    public List<CompanyManagementResponse> getAllCompanies() {
        return companyService.getAllCompanies();
    }

    // Get one company
    @GetMapping("/{companyId}")
    public CompanyManagementResponse getCompany(
            @PathVariable Long companyId) {

        return companyService.getCompanyById(companyId);
    }

    // Update company
    @PutMapping("/{companyId}")
    public CompanyManagementResponse updateCompany(
            @PathVariable Long companyId,
            @Valid @RequestBody CompanyUpdateRequest request) {

        return companyService.updateCompany(companyId, request);
    }

    // Activate or suspend company
    @PatchMapping("/{companyId}/status")
    public CompanyManagementResponse updateCompanyStatus(
            @PathVariable Long companyId,
            @Valid @RequestBody CompanyStatusRequest request) {

        return companyService.updateCompanyStatus(
                companyId,
                request.getStatus()
        );
    }
}
