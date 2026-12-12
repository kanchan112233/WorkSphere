
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.model.PlatformSetting;
import com.worksphere.worksphere.service.PlatformSettingService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/super-admin/settings")
@CrossOrigin(origins = "http://localhost:5173")
public class SuperAdminSettingsController {

    private final PlatformSettingService service;

    public SuperAdminSettingsController(PlatformSettingService service) {
        this.service = service;
    }

    @GetMapping
    public PlatformSetting getSettings() {
        return service.getSettings();
    }

    @PutMapping
    public PlatformSetting updateSettings(
            @RequestBody PlatformSetting request) {
        return service.updateSettings(request);
    }
}
