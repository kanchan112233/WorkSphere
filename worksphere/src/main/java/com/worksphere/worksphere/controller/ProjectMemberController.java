
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.AddProjectMemberRequest;
import com.worksphere.worksphere.dto.ProjectMemberResponse;
import com.worksphere.worksphere.service.ProjectMemberService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/projects/{projectId}/members")
@RequiredArgsConstructor
public class ProjectMemberController {

    private final ProjectMemberService projectMemberService;

    // Add an employee to a project.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectMemberResponse addMember(
            @PathVariable Long projectId,
            @Valid @RequestBody AddProjectMemberRequest request) {

        return projectMemberService.addMember(projectId, request);
    }

    // Get all members of a project.
    @GetMapping
    public List<ProjectMemberResponse> getProjectMembers(
            @PathVariable Long projectId) {

        return projectMemberService.getProjectMembers(projectId);
    }

    // Remove an employee from a project.
    @DeleteMapping("/{userId}")
    public Map<String, String> removeMember(
            @PathVariable Long projectId,
            @PathVariable Long userId) {

        projectMemberService.removeMember(projectId, userId);

        return Map.of("message", "Project member removed successfully");
    }
}
