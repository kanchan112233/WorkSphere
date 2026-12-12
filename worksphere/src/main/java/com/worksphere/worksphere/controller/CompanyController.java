
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.CompanyRegistrationRequest;
import com.worksphere.worksphere.dto.WorkspaceResponse;
import com.worksphere.worksphere.service.CompanyService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;

    // Public registration: creates a PENDING request only
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> registerCompany(
            @Valid @RequestBody CompanyRegistrationRequest request) {

        return companyService.registerCompany(request);
    }

    // Get logged-in user's approved workspaces
    @GetMapping("/my-workspaces")
    public List<WorkspaceResponse> getMyWorkspaces(
            Authentication authentication) {

        return companyService.getMyWorkspaces(
                authentication.getName()
        );
    }
}
