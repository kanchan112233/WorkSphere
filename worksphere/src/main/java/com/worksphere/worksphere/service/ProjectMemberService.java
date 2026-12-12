
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.AddProjectMemberRequest;
import com.worksphere.worksphere.dto.ProjectMemberResponse;
import com.worksphere.worksphere.exception.DuplicateResourceException;
import com.worksphere.worksphere.model.CompanyMembership;
import com.worksphere.worksphere.model.Project;
import com.worksphere.worksphere.model.ProjectMember;
import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.repository.CompanyMembershipRepository;
import com.worksphere.worksphere.repository.ProjectMemberRepository;
import com.worksphere.worksphere.repository.ProjectRepository;
import com.worksphere.worksphere.repository.UserRepository;
import com.worksphere.worksphere.security.CompanyContext;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectMemberService {

    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectRepository projectRepository;
    private final CompanyMembershipRepository companyMembershipRepository;
    private final UserRepository userRepository;

    @Transactional
    public ProjectMemberResponse addMember(
            Long projectId,
            AddProjectMemberRequest request) {

        Long companyId = CompanyContext.getCompanyId();
        String role = CompanyContext.getRole();

        Project project = getActiveProject(projectId, companyId);

        // Admin can add members to any company project.
        // Manager can add members only to projects they lead.
        checkProjectManagementPermission(project);

        CompanyMembership companyMembership =
                companyMembershipRepository
                        .findByCompanyIdAndUserId(
                                companyId,
                                request.getUserId()
                        )
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Active company member not found"
                        ));

        User user = companyMembership.getUser();

        if (!"ACTIVE".equals(companyMembership.getStatus())
                || !"ACTIVE".equals(user.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The user is not active in this company"
            );
        }

        if (projectMemberRepository.existsByProjectIdAndUserId(
                projectId, user.getId())) {

            throw new DuplicateResourceException(
                    "This user is already a member of the project"
            );
        }

        ProjectMember member = new ProjectMember();
        member.setProject(project);
        member.setUser(user);
        member.setRole("PROJECT_MEMBER");

        ProjectMember savedMember = projectMemberRepository.save(member);

        return mapToResponse(savedMember);
    }

    @Transactional(readOnly = true)
    public List<ProjectMemberResponse> getProjectMembers(Long projectId) {

        Long companyId = CompanyContext.getCompanyId();

        getProject(projectId, companyId);

        return projectMemberRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public void removeMember(Long projectId, Long userId) {

        Long companyId = CompanyContext.getCompanyId();
        String currentRole = CompanyContext.getRole();

        Project project = getActiveProject(projectId, companyId);

        ProjectMember member = projectMemberRepository
                .findByProjectIdAndUserId(project.getId(), userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project member not found"
                ));

        // Company Admin can remove any project member.
        if ("COMPANY_ADMIN".equals(currentRole)) {
            projectMemberRepository.delete(member);
            return;
        }

        // Only Managers can use the remaining removal rules.
        if (!"MANAGER".equals(currentRole)) {
            throw new AccessDeniedException(
                    "Only Company Admins and Managers can remove project members"
            );
        }

        // Manager cannot remove themselves.
        User currentUser = getCurrentUser();

        if (currentUser.getId().equals(userId)) {
            throw new AccessDeniedException(
                    "Manager cannot remove themselves from the project"
            );
        }

        // Manager must be the Project Lead of this project.
        checkProjectLead(project, currentUser);

        // Manager cannot remove another Manager or Project Lead.
        if (!"PROJECT_MEMBER".equals(member.getRole())) {
            throw new AccessDeniedException(
                    "Only Company Admin can remove a Manager or Project Lead"
            );
        }

        projectMemberRepository.delete(member);
    }

    private void checkProjectManagementPermission(Project project) {

        String role = CompanyContext.getRole();

        if ("COMPANY_ADMIN".equals(role)) {
            return;
        }

        if (!"MANAGER".equals(role)) {
            throw new AccessDeniedException(
                    "You are not allowed to manage project members"
            );
        }

        checkProjectLead(project, getCurrentUser());
    }

    private void checkProjectLead(Project project, User user) {

        boolean isProjectLead =
                projectMemberRepository.existsByProjectIdAndUserIdAndRoleIn(
                        project.getId(),
                        user.getId(),
                        List.of("PROJECT_LEAD")
                );

        if (!isProjectLead) {
            throw new AccessDeniedException(
                    "Only the Project Lead can manage members of this project"
            );
        }
    }

    private User getCurrentUser() {

        String email = org.springframework.security.core.context.SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private Project getProject(Long projectId, Long companyId) {

        return projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));
    }

    private Project getActiveProject(Long projectId, Long companyId) {

        Project project = getProject(projectId, companyId);

        if (!"ACTIVE".equals(project.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot modify members of an archived project"
            );
        }

        return project;
    }

    private ProjectMemberResponse mapToResponse(ProjectMember member) {

        User user = member.getUser();

        return new ProjectMemberResponse(
                member.getId(),
                member.getProject().getId(),
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                member.getRole(),
                member.getCreatedAt()
        );
    }
}
