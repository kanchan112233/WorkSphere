
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.EmployeeRegistrationRequest;
import com.worksphere.worksphere.dto.EmployeeResponse;
import com.worksphere.worksphere.dto.UpdateEmployeeRoleRequest;
import com.worksphere.worksphere.dto.UpdateEmployeeStatusRequest;
import com.worksphere.worksphere.service.EmployeeService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    // Only Company Admin can register employees.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public EmployeeResponse registerEmployee(
            @Valid @RequestBody EmployeeRegistrationRequest request) {

        return employeeService.registerEmployee(request);
    }

    // Company Admin and Manager can view company employees.
    @GetMapping
    @PreAuthorize("hasAnyRole('COMPANY_ADMIN', 'MANAGER')")
    public List<EmployeeResponse> getCompanyEmployees() {

        return employeeService.getCompanyEmployees();
    }

    // Only Company Admin can change employee roles.
    @PatchMapping("/{userId}/role")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public EmployeeResponse updateEmployeeRole(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateEmployeeRoleRequest request) {

        return employeeService.updateEmployeeRole(
                userId,
                request.getRole()
        );
    }

    // Only Company Admin can activate or deactivate employees.
    @PatchMapping("/{userId}/status")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public EmployeeResponse updateEmployeeStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateEmployeeStatusRequest request) {

        return employeeService.updateEmployeeStatus(
                userId,
                request.getStatus()
        );
    }
}
