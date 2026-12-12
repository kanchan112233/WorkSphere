
package com.worksphere.worksphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProjectRequest {

    @NotBlank(message = "Project name is required")
    @Size(max = 150, message = "Project name cannot exceed 150 characters")
    private String name;

    @NotBlank(message = "Project key is required")
    @Size(max = 20, message = "Project key cannot exceed 20 characters")
    @Pattern(
            regexp = "^[A-Za-z][A-Za-z0-9_]{1,19}$",
            message = "Project key must start with a letter and contain only letters, numbers or underscores"
    )
    private String projectKey;

    @Size(max = 5000, message = "Description cannot exceed 5000 characters")
    private String description;

    @Positive(message = "Manager ID must be positive")
    private Long managerId;
}
