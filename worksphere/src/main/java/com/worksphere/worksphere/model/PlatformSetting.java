
package com.worksphere.worksphere.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "platform_settings")
@Getter
@Setter
@NoArgsConstructor
public class PlatformSetting {

    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private String platformName = "WorkSphere";

    @Column(nullable = false)
    private String supportEmail = "support@worksphere.com";

    @Column(nullable = false)
    private boolean maintenanceMode = false;

    @Column(nullable = false)
    private boolean allowRegistrations = true;
}
