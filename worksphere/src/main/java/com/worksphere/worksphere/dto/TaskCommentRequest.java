
package com.worksphere.worksphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskCommentRequest {

    @NotBlank(message = "Comment cannot be empty")
    @Size(max = 3000, message = "Comment cannot exceed 3000 characters")
    private String message;
}
