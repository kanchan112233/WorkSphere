
package com.worksphere.worksphere.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SuperAdminAdministratorResponse {

    private Long membershipId;
    private Long userId;
    private Long companyId;
    private String fullName;
    private String email;
    private String companyName;
    private String role;
    private String status;
}
