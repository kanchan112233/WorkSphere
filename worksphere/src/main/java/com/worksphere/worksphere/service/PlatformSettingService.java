
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.model.PlatformSetting;
import com.worksphere.worksphere.repository.PlatformSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PlatformSettingService {

    private final PlatformSettingRepository repository;

    public PlatformSettingService(PlatformSettingRepository repository) {
        this.repository = repository;
    }

    public PlatformSetting getSettings() {
        return repository.findById(1L)
                .orElseGet(() -> repository.save(new PlatformSetting()));
    }

    @Transactional
    public PlatformSetting updateSettings(PlatformSetting request) {
        PlatformSetting settings = getSettings();

        settings.setPlatformName(request.getPlatformName());
        settings.setSupportEmail(request.getSupportEmail());
        settings.setMaintenanceMode(request.isMaintenanceMode());
        settings.setAllowRegistrations(request.isAllowRegistrations());

        return repository.save(settings);
    }
}
