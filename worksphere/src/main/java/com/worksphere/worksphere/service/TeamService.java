
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.TeamMemberResponse;
import com.worksphere.worksphere.model.ProjectMember;
import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.repository.ProjectMemberRepository;
import com.worksphere.worksphere.repository.UserRepository;
import com.worksphere.worksphere.security.CompanyContext;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final ProjectMemberRepository projectMemberRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TeamMemberResponse> getMyTeam() {

        // Managers and employees can view teammates
        // from projects they are members of.
        String role = CompanyContext.getRole();

        if (!"EMPLOYEE".equals(role)
                && !"MANAGER".equals(role)) {
            throw new AccessDeniedException(
                    "Only managers and employees can access their project teams"
            );
        }

        Long companyId = CompanyContext.getCompanyId();

        if (companyId == null) {
            throw new AccessDeniedException(
                    "Company workspace not selected"
            );
        }

        // Get logged-in user's email from authentication.
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {
            throw new AccessDeniedException(
                    "Authentication required"
            );
        }

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Logged-in user not found"
                        )
                );

        // Fetch only members who share projects with the current user.
        List<ProjectMember> members =
                projectMemberRepository
                        .findTeamMembersByUserIdAndCompanyId(
                                currentUser.getId(),
                                companyId
                        );

        return members.stream()
                .map(member -> {

                    User user = member.getUser();

                    return new TeamMemberResponse(
                            user.getId(),
                            user.getFirstName(),
                            user.getLastName(),
                            user.getEmail(),
                            member.getProject().getName(),
                            member.getProject().getProjectKey(),
                            member.getRole(),
                            member.getCreatedAt()
                    );
                })
                .toList();
    }
}
