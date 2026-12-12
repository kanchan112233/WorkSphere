
package com.worksphere.worksphere.dto;

import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdministratorRoleRequest {

    @Pattern(
            regexp = "COMPANY_ADMIN|MANAGER|EMPLOYEE",
            message = "Invalid company role"
    )
    private String role;
}
