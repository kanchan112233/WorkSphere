
package com.worksphere.worksphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateEmployeeRoleRequest {

    @NotBlank(message = "Role is required")
    @Pattern(
            regexp = "COMPANY_ADMIN|MANAGER|EMPLOYEE",
            message = "Invalid company role"
    )
    private String role;
}
