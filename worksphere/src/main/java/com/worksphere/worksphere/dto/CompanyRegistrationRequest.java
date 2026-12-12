
package com.worksphere.worksphere.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyRegistrationRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 150, message = "Company name cannot exceed 150 characters")
    private String name;

    @NotBlank(message = "Company slug is required")
    @Size(max = 100, message = "Company slug cannot exceed 100 characters")
    private String slug;

    @NotNull(message = "Administrator details are required")
    @Valid
    private UserRegistrationRequest admin;
}
