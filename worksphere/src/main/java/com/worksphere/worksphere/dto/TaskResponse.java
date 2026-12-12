
package com.worksphere.worksphere.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class TaskResponse {

    private Long taskId;
    private String taskKey;

    private Long companyId;
    private Long projectId;

    private String title;
    private String description;

    private String status;
    private String priority;

    private Long assigneeId;
    private String assigneeName;

    private Long reporterId;
    private String reporterEmail;

    private LocalDate dueDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
