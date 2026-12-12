
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.ProjectRequest;
import com.worksphere.worksphere.dto.ProjectResponse;
import com.worksphere.worksphere.dto.ProjectUpdateRequest;
import com.worksphere.worksphere.service.ProjectService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    // Create project
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse createProject(
            @Valid @RequestBody ProjectRequest request) {

        return projectService.createProject(request);
    }

    // Get all projects for current company
    @GetMapping
    public List<ProjectResponse> getCompanyProjects() {

        return projectService.getCompanyProjects();
    }

    // Get project by ID
    @GetMapping("/{projectId}")
    public ProjectResponse getProjectById(
            @PathVariable Long projectId) {

        return projectService.getProjectById(projectId);
    }

    // Update project
    @PutMapping("/{projectId}")
    public ProjectResponse updateProject(
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectUpdateRequest request) {

        return projectService.updateProject(projectId, request);
    }


    // Archive project
    @PatchMapping("/{projectId}/archive")
    public ProjectResponse archiveProject(
            @PathVariable Long projectId) {

        return projectService.archiveProject(projectId);
    }


    @GetMapping("/archived")
    public ResponseEntity<List<ProjectResponse>> getArchivedProjects() {
        return ResponseEntity.ok(projectService.getArchivedProjects());
    }

    @PatchMapping("/{projectId}/restore")
    public ResponseEntity<ProjectResponse> restoreProject(
            @PathVariable Long projectId) {

        return ResponseEntity.ok(
                projectService.restoreProject(projectId)
        );
    }

}
