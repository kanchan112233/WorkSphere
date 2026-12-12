
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.ProjectRequest;
import com.worksphere.worksphere.dto.ProjectResponse;
import com.worksphere.worksphere.dto.ProjectUpdateRequest;

import com.worksphere.worksphere.exception.DuplicateResourceException;

import com.worksphere.worksphere.model.Company;
import com.worksphere.worksphere.model.CompanyMembership;
import com.worksphere.worksphere.model.Project;
import com.worksphere.worksphere.model.ProjectMember;
import com.worksphere.worksphere.model.User;

import com.worksphere.worksphere.repository.CompanyMembershipRepository;
import com.worksphere.worksphere.repository.CompanyRepository;
import com.worksphere.worksphere.repository.ProjectMemberRepository;
import com.worksphere.worksphere.repository.ProjectRepository;
import com.worksphere.worksphere.repository.UserRepository;

import com.worksphere.worksphere.security.CompanyContext;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final CompanyMembershipRepository companyMembershipRepository;

    // ==========================================
    // CREATE PROJECT
    // ==========================================

    @Transactional
    public ProjectResponse createProject(ProjectRequest request) {

        Long companyId = CompanyContext.getCompanyId();
        String role = CompanyContext.getRole();

        checkProjectManagementPermission();

        // Manager automatically becomes Project Lead.
        if ("MANAGER".equals(role) && request.getManagerId() != null) {
            throw new AccessDeniedException(
                    "Managers automatically become Project Lead when creating a project"
            );
        }

        String projectKey = request.getProjectKey()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (projectRepository.existsByCompanyIdAndProjectKey(
                companyId, projectKey)) {

            throw new DuplicateResourceException(
                    "A project with this key already exists in your company"
            );
        }

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found"
                ));

        User creator = getCurrentUser();

        CompanyMembership selectedLeadMembership = null;

        // Admin must select themselves or an active Manager.
        if ("COMPANY_ADMIN".equals(role)) {

            if (request.getManagerId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Please select a Project Lead"
                );
            }

            selectedLeadMembership = companyMembershipRepository
                    .findByCompanyIdAndUserId(
                            companyId,
                            request.getManagerId()
                    )
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Selected Project Lead does not belong to this company"
                    ));

            String selectedRole = selectedLeadMembership.getRole();

            boolean validRole =
                    "COMPANY_ADMIN".equals(selectedRole)
                            || "MANAGER".equals(selectedRole);

            if (!validRole
                    || !"ACTIVE".equals(selectedLeadMembership.getStatus())
                    || !"ACTIVE".equals(selectedLeadMembership.getUser().getStatus())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Select an active Company Admin or Manager"
                );
            }
        }

        Project project = new Project();

        project.setCompany(company);
        project.setName(request.getName().trim());
        project.setProjectKey(projectKey);

        project.setDescription(
                request.getDescription() == null
                        ? null
                        : request.getDescription().trim()
        );

        project.setStatus("ACTIVE");
        project.setCreatedBy(creator);

        Project savedProject = projectRepository.save(project);

        boolean adminSelectedSelf =
                "COMPANY_ADMIN".equals(role)
                        && selectedLeadMembership.getUser().getId().equals(creator.getId());

        // Add creator to project.
        ProjectMember creatorMembership = new ProjectMember();

        creatorMembership.setProject(savedProject);
        creatorMembership.setUser(creator);

        if ("COMPANY_ADMIN".equals(role) || "MANAGER".equals(role)) {
            creatorMembership.setRole("PROJECT_LEAD");
        } else {
            creatorMembership.setRole("PROJECT_MEMBER");
        }

        projectMemberRepository.save(creatorMembership);

        // Add selected Manager as an additional Project Lead.
        if ("COMPANY_ADMIN".equals(role) && !adminSelectedSelf) {

            ProjectMember leadMembership = new ProjectMember();

            leadMembership.setProject(savedProject);
            leadMembership.setUser(selectedLeadMembership.getUser());
            leadMembership.setRole("PROJECT_LEAD");

            projectMemberRepository.save(leadMembership);
        }

        return mapToResponse(savedProject);
    }

    // ==========================================
    // GET ACTIVE COMPANY PROJECTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<ProjectResponse> getCompanyProjects() {

        Long companyId = CompanyContext.getCompanyId();
        String role = CompanyContext.getRole();

        if ("COMPANY_ADMIN".equals(role)) {

            return projectRepository
                    .findByCompanyIdAndStatus(companyId, "ACTIVE")
                    .stream()
                    .map(this::mapToResponse)
                    .toList();
        }

        if ("MANAGER".equals(role) || "EMPLOYEE".equals(role)) {

            User currentUser = getCurrentUser();

            return projectMemberRepository
                    .findProjectsByUserIdAndCompanyId(
                            currentUser.getId(),
                            companyId
                    )
                    .stream()
                    .filter(project -> "ACTIVE".equals(project.getStatus()))
                    .map(this::mapToResponse)
                    .toList();
        }

        throw new AccessDeniedException(
                "You are not allowed to view projects"
        );
    }

    // ==========================================
    // GET PROJECT BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Long projectId) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));

        checkProjectViewPermission(projectId);

        return mapToResponse(project);
    }

    // ==========================================
    // UPDATE PROJECT
    // ==========================================

    @Transactional
    public ProjectResponse updateProject(
            Long projectId,
            ProjectUpdateRequest request) {

        Long companyId = CompanyContext.getCompanyId();

        checkProjectManagementPermission();

        Project project = projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));

        checkProjectAccess(project, getCurrentUser());

        if (!"ACTIVE".equals(project.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Archived projects cannot be updated"
            );
        }

        project.setName(request.getName().trim());

        project.setDescription(
                request.getDescription() == null
                        ? null
                        : request.getDescription().trim()
        );

        Project updatedProject = projectRepository.save(project);

        return mapToResponse(updatedProject);
    }

    // ==========================================
    // ARCHIVE PROJECT
    // ==========================================

    @Transactional
    public ProjectResponse archiveProject(Long projectId) {

        Long companyId = CompanyContext.getCompanyId();

        checkProjectManagementPermission();

        Project project = projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));

        checkProjectAccess(project, getCurrentUser());

        if ("ARCHIVED".equals(project.getStatus())) {
            return mapToResponse(project);
        }

        project.setStatus("ARCHIVED");

        Project archivedProject = projectRepository.save(project);

        return mapToResponse(archivedProject);
    }

    // ==========================================
    // GET ARCHIVED PROJECTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<ProjectResponse> getArchivedProjects() {

        Long companyId = CompanyContext.getCompanyId();
        String role = CompanyContext.getRole();

        List<Project> archivedProjects = projectRepository
                .findByCompanyIdAndStatus(companyId, "ARCHIVED");

        // Company Admin sees all archived company projects.
        if ("COMPANY_ADMIN".equals(role)) {

            return archivedProjects.stream()
                    .map(this::mapToResponse)
                    .toList();
        }

        // Manager sees archived projects where they are Project Lead.
        if ("MANAGER".equals(role)) {

            User currentUser = getCurrentUser();

            return archivedProjects.stream()
                    .filter(project ->
                            projectMemberRepository
                                    .existsByProjectIdAndUserIdAndRoleIn(
                                            project.getId(),
                                            currentUser.getId(),
                                            List.of("PROJECT_LEAD")
                                    )
                    )
                    .map(this::mapToResponse)
                    .toList();
        }

        throw new AccessDeniedException(
                "You are not allowed to view archived projects"
        );
    }

    // ==========================================
    // RESTORE ARCHIVED PROJECT
    // ==========================================

    @Transactional
    public ProjectResponse restoreProject(Long projectId) {

        Long companyId = CompanyContext.getCompanyId();
        String role = CompanyContext.getRole();

        Project project = projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));

        if (!"ARCHIVED".equals(project.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Project is not archived"
            );
        }

        // Company Admin can restore any company project.
        if ("COMPANY_ADMIN".equals(role)) {
            project.setStatus("ACTIVE");
            return mapToResponse(projectRepository.save(project));
        }

        // Manager can restore only projects where they are Project Lead.
        if ("MANAGER".equals(role)) {

            User currentUser = getCurrentUser();

            boolean isProjectLead =
                    projectMemberRepository.existsByProjectIdAndUserIdAndRoleIn(
                            projectId,
                            currentUser.getId(),
                            List.of("PROJECT_LEAD")
                    );

            if (!isProjectLead) {
                throw new AccessDeniedException(
                        "You can restore only projects where you are Project Lead"
                );
            }

            project.setStatus("ACTIVE");
            return mapToResponse(projectRepository.save(project));
        }

        throw new AccessDeniedException(
                "You are not allowed to restore projects"
        );
    }
    // ==========================================
    // PROJECT VIEW PERMISSION
    // ==========================================

    private void checkProjectViewPermission(Long projectId) {

        String role = CompanyContext.getRole();

        if ("COMPANY_ADMIN".equals(role)) {
            return;
        }

        if (!"MANAGER".equals(role) && !"EMPLOYEE".equals(role)) {
            throw new AccessDeniedException(
                    "You are not allowed to view this project"
            );
        }

        User currentUser = getCurrentUser();

        boolean isMember = projectMemberRepository
                .existsByProjectIdAndUserId(
                        projectId,
                        currentUser.getId()
                );

        if (!isMember) {
            throw new AccessDeniedException(
                    "You are not a member of this project"
            );
        }
    }

    // ==========================================
    // PROJECT ACCESS CHECK
    // ==========================================

    private void checkProjectAccess(Project project, User user) {

        String role = CompanyContext.getRole();

        if ("COMPANY_ADMIN".equals(role)) {
            return;
        }

        if (!"MANAGER".equals(role)) {
            throw new AccessDeniedException(
                    "You are not allowed to manage this project"
            );
        }

        boolean hasManagementAccess =
                projectMemberRepository.existsByProjectIdAndUserIdAndRoleIn(
                        project.getId(),
                        user.getId(),
                        List.of("PROJECT_LEAD")
                );

        if (!hasManagementAccess) {
            throw new AccessDeniedException(
                    "You can manage only projects where you are the Project Lead"
            );
        }
    }

    // ==========================================
    // PROJECT MANAGEMENT PERMISSION
    // ==========================================

    private void checkProjectManagementPermission() {

        String role = CompanyContext.getRole();

        if (!"COMPANY_ADMIN".equals(role)
                && !"MANAGER".equals(role)) {

            throw new AccessDeniedException(
                    "You are not allowed to manage projects"
            );
        }
    }

    // ==========================================
    // GET CURRENT USER
    // ==========================================

    private User getCurrentUser() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Authenticated user not found"
                ));
    }

    // ==========================================
    // ENTITY TO RESPONSE DTO MAPPING
    // ==========================================

    private ProjectResponse mapToResponse(Project project) {

        return new ProjectResponse(
                project.getId(),
                project.getCompany().getId(),
                project.getName(),
                project.getProjectKey(),
                project.getDescription(),
                project.getStatus(),
                project.getCreatedBy().getId(),
                project.getCreatedBy().getEmail(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }
}
