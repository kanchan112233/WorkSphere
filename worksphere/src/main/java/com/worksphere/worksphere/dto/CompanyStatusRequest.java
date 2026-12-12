
package com.worksphere.worksphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyStatusRequest {

    @NotBlank(message = "Status is required")
    @Pattern(
            regexp = "ACTIVE|SUSPENDED",
            message = "Status must be ACTIVE or SUSPENDED"
    )
    private String status;
}
