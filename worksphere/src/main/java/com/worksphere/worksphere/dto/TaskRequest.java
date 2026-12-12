
package com.worksphere.worksphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Positive;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class TaskRequest {

    @NotBlank(message = "Task title is required")
    @Size(max = 200)
    private String title;

    @Size(max = 5000)
    private String description;

    @Pattern(
            regexp = "LOW|MEDIUM|HIGH|URGENT",
            message = "Priority must be LOW, MEDIUM, HIGH or URGENT"
    )
    private String priority = "MEDIUM";

    @Pattern(
            regexp = "TODO|IN_PROGRESS|IN_REVIEW|DONE",
            message = "Invalid task status"
    )
    private String status = "TODO";

    @Positive(message = "Assignee ID must be positive")
    private Long assigneeId;

    private LocalDate dueDate;
}
