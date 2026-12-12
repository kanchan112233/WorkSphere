
package com.worksphere.worksphere.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class CompanyManagementResponse {

    private Long id;
    private String name;
    private String slug;
    private String status;
    private LocalDateTime createdAt;
    private long totalMembers;
}
