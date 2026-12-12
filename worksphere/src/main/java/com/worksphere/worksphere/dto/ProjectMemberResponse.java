
package com.worksphere.worksphere.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class ProjectMemberResponse {

    private Long memberId;
    private Long projectId;
    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String role;
    private LocalDateTime joinedAt;
}
