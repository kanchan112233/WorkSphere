
package com.worksphere.worksphere.dto;

public record WorkspaceResponse(
        Long companyId,
        String companyName,
        String companySlug,
        String role
) {
}
