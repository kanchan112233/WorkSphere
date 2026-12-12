
package com.worksphere.worksphere.dto;

import java.time.LocalDateTime;

public record TeamMemberResponse(
        Long userId,
        String firstName,
        String lastName,
        String email,
        String projectName,
        String projectKey,
        String projectRole,
        LocalDateTime joinedAt
) {
}
