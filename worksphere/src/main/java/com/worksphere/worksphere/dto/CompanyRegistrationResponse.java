package com.worksphere.worksphere.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CompanyRegistrationResponse {

    private Long companyId;
    private String companyName;
    private String companySlug;
    private String companyStatus;

    private Long adminUserId;
    private String adminName;
    private String adminEmail;
    private String adminRole;
}