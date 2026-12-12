
package com.worksphere.worksphere.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class TaskActivityResponse {

    private Long id;
    private Long taskId;
    private Long userId;
    private String userName;
    private String activityType;
    private String message;
    private LocalDateTime createdAt;
}
