
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.TaskActivityResponse;
import com.worksphere.worksphere.service.TaskService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/projects/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final TaskService taskService;

    @GetMapping("/recent")
    public List<TaskActivityResponse> getRecentActivities() {
        return taskService.getRecentCompanyActivities();
    }
}
