
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.CreateAdministratorRequest;
import com.worksphere.worksphere.dto.AdministratorRoleRequest;
import com.worksphere.worksphere.dto.AdministratorStatusRequest;
import com.worksphere.worksphere.dto.SuperAdminAdministratorResponse;
import com.worksphere.worksphere.service.SuperAdminAdministratorService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/super-admin/administrators")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class SuperAdminAdministratorController {

    private final SuperAdminAdministratorService administratorService;

    @GetMapping
    public List<SuperAdminAdministratorResponse> getAll() {
        return administratorService.getAllAdministrators();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SuperAdminAdministratorResponse create(
            @Valid @RequestBody CreateAdministratorRequest request) {
        return administratorService.createAdministrator(request);
    }

    @PatchMapping("/{id}/role")
    public SuperAdminAdministratorResponse updateRole(
            @PathVariable Long id,
            @Valid @RequestBody AdministratorRoleRequest request) {
        return administratorService.updateRole(id, request.getRole());
    }

    @PatchMapping("/{id}/status")
    public SuperAdminAdministratorResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AdministratorStatusRequest request) {
        return administratorService.updateStatus(id, request.getStatus());
    }
}
