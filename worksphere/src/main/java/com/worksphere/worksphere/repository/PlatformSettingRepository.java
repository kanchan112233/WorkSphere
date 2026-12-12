
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.PlatformSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlatformSettingRepository
        extends JpaRepository<PlatformSetting, Long> {
}
