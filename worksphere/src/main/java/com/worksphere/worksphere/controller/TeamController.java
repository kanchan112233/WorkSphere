
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.TeamMemberResponse;
import com.worksphere.worksphere.service.TeamService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/team")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    // Get colleagues working on the same projects.
    @GetMapping("/my-team")
    public List<TeamMemberResponse> getMyTeam() {
        return teamService.getMyTeam();
    }
}
