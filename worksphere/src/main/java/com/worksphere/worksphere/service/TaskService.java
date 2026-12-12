
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.dto.TaskRequest;
import com.worksphere.worksphere.dto.TaskResponse;
import com.worksphere.worksphere.dto.TaskCommentRequest;
import com.worksphere.worksphere.dto.TaskActivityResponse;

import com.worksphere.worksphere.model.Project;
import com.worksphere.worksphere.model.Task;
import com.worksphere.worksphere.model.TaskActivity;
import com.worksphere.worksphere.model.User;

import com.worksphere.worksphere.repository.ProjectMemberRepository;
import com.worksphere.worksphere.repository.ProjectRepository;
import com.worksphere.worksphere.repository.TaskRepository;
import com.worksphere.worksphere.repository.TaskActivityRepository;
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
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final UserRepository userRepository;
    private final TaskActivityRepository taskActivityRepository;

    // ==========================================
    // ROLE HELPERS
    // ==========================================

    private boolean isAdminOrManager() {
        String role = CompanyContext.getRole();

        return "COMPANY_ADMIN".equals(role)
                || "MANAGER".equals(role);
    }

    private void checkAllowedRole() {
        String role = CompanyContext.getRole();

        if (!"COMPANY_ADMIN".equals(role)
                && !"MANAGER".equals(role)
                && !"EMPLOYEE".equals(role)) {

            throw new AccessDeniedException(
                    "You do not have permission to access tasks"
            );
        }
    }

    // Employees can access only tasks assigned to them.
    private void checkTaskVisibility(Task task, User currentUser) {

        checkAllowedRole();

        if (isAdminOrManager()) {
            return;
        }

        if (task.getAssignee() == null
                || !Objects.equals(
                task.getAssignee().getId(),
                currentUser.getId()
        )) {

            throw new AccessDeniedException(
                    "You can only access tasks assigned to you"
            );
        }
    }

    // ==========================================
    // CREATE TASK
    // ==========================================

    @Transactional
    public TaskResponse createTask(Long projectId, TaskRequest request) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getActiveProject(projectId, companyId);
        User reporter = getCurrentUser();

        checkAllowedRole();

        if (!isAdminOrManager()) {
            throw new AccessDeniedException(
                    "Only Admin and Manager can create tasks"
            );
        }

        checkProjectAccess(project, reporter);

        Task task = new Task();

        task.setCompany(project.getCompany());
        task.setProject(project);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setTaskKey(generateTaskKey(projectId, companyId));

        task.setStatus(
                request.getStatus() == null
                        ? "TODO"
                        : request.getStatus()
        );

        task.setPriority(
                request.getPriority() == null
                        ? "MEDIUM"
                        : request.getPriority()
        );

        task.setReporter(reporter);
        task.setAssignee(getAssignee(request.getAssigneeId(), project));
        task.setDueDate(request.getDueDate());

        Task savedTask = taskRepository.save(task);

        recordActivity(
                savedTask,
                reporter,
                "TASK_CREATED",
                "Task created"
        );

        return mapToResponse(savedTask);
    }

    // ==========================================
    // GET ALL PROJECT TASKS
    // ==========================================

    @Transactional(readOnly = true)
    public List<TaskResponse> getProjectTasks(Long projectId) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkProjectAccess(project, currentUser);
        checkAllowedRole();

        List<Task> tasks;

        if (isAdminOrManager()) {

            tasks = taskRepository
                    .findByCompanyIdAndProjectIdOrderByCreatedAtDesc(
                            companyId,
                            projectId
                    );

        } else {

            tasks = taskRepository
                    .findByCompanyIdAndProjectIdAndAssigneeIdOrderByCreatedAtDesc(
                            companyId,
                            projectId,
                            currentUser.getId()
                    );
        }

        return tasks.stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET TASK BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long projectId, Long taskId) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkProjectAccess(project, currentUser);

        Task task = findTask(taskId, companyId, projectId);

        checkTaskVisibility(task, currentUser);

        return mapToResponse(task);
    }

    // ==========================================
    // UPDATE TASK DETAILS
    // ADMIN AND MANAGER ONLY
    // ==========================================

    @Transactional
    public TaskResponse updateTask(
            Long projectId,
            Long taskId,
            TaskRequest request) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getActiveProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkAllowedRole();

        if (!isAdminOrManager()) {
            throw new AccessDeniedException(
                    "Employees can only update task status"
            );
        }

        checkProjectAccess(project, currentUser);

        Task task = findTask(taskId, companyId, projectId);

        String oldStatus = task.getStatus();
        String oldPriority = task.getPriority();

        Long oldAssigneeId = task.getAssignee() == null
                ? null
                : task.getAssignee().getId();

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());

        task.setPriority(
                request.getPriority() == null
                        ? "MEDIUM"
                        : request.getPriority()
        );

        task.setStatus(
                request.getStatus() == null
                        ? task.getStatus()
                        : request.getStatus()
        );

        task.setAssignee(getAssignee(request.getAssigneeId(), project));
        task.setDueDate(request.getDueDate());

        Task updatedTask = taskRepository.save(task);

        recordActivity(
                updatedTask,
                currentUser,
                "TASK_UPDATED",
                "Task details updated"
        );

        if (!Objects.equals(oldStatus, updatedTask.getStatus())) {

            recordActivity(
                    updatedTask,
                    currentUser,
                    "STATUS_CHANGED",
                    "Status changed from " + oldStatus
                            + " to " + updatedTask.getStatus()
            );
        }

        if (!Objects.equals(oldPriority, updatedTask.getPriority())) {

            recordActivity(
                    updatedTask,
                    currentUser,
                    "PRIORITY_CHANGED",
                    "Priority changed from " + oldPriority
                            + " to " + updatedTask.getPriority()
            );
        }

        Long newAssigneeId = updatedTask.getAssignee() == null
                ? null
                : updatedTask.getAssignee().getId();

        if (!Objects.equals(oldAssigneeId, newAssigneeId)) {

            recordActivity(
                    updatedTask,
                    currentUser,
                    "ASSIGNEE_CHANGED",
                    "Task assignee changed"
            );
        }

        return mapToResponse(updatedTask);
    }

    // ==========================================
    // UPDATE TASK STATUS ONLY
    // EMPLOYEE CAN UPDATE OWN ASSIGNED TASK
    // ==========================================

    @Transactional
    public TaskResponse updateTaskStatus(
            Long projectId,
            Long taskId,
            String newStatus) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getActiveProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkAllowedRole();
        checkProjectAccess(project, currentUser);

        Task task = findTask(taskId, companyId, projectId);

        checkTaskVisibility(task, currentUser);

        String oldStatus = task.getStatus();

        if (!Objects.equals(oldStatus, newStatus)) {

            task.setStatus(newStatus);

            Task updatedTask = taskRepository.save(task);

            recordActivity(
                    updatedTask,
                    currentUser,
                    "STATUS_CHANGED",
                    "Status changed from " + oldStatus
                            + " to " + newStatus
            );

            return mapToResponse(updatedTask);
        }

        return mapToResponse(task);
    }

    // ==========================================
    // DELETE TASK
    // ADMIN AND MANAGER ONLY
    // ==========================================

    @Transactional
    public void deleteTask(Long projectId, Long taskId) {

        Long companyId = CompanyContext.getCompanyId();

        getActiveProject(projectId, companyId);

        checkProjectManagementPermission();

        Task task = findTask(taskId, companyId, projectId);

        taskRepository.delete(task);
    }

    // ==========================================
    // ADD TASK COMMENT
    // ==========================================

    @Transactional
    public TaskActivityResponse addComment(
            Long projectId,
            Long taskId,
            TaskCommentRequest request) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getActiveProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkProjectAccess(project, currentUser);

        Task task = findTask(taskId, companyId, projectId);

        checkTaskVisibility(task, currentUser);

        TaskActivity activity = new TaskActivity();

        activity.setCompany(project.getCompany());
        activity.setTask(task);
        activity.setUser(currentUser);
        activity.setActivityType("COMMENT");
        activity.setMessage(request.getMessage().trim());

        return mapActivity(taskActivityRepository.save(activity));
    }

    // ==========================================
    // GET TASK COMMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<TaskActivityResponse> getComments(
            Long projectId,
            Long taskId) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkProjectAccess(project, currentUser);

        Task task = findTask(taskId, companyId, projectId);

        checkTaskVisibility(task, currentUser);

        return taskActivityRepository
                .findByCompanyIdAndTaskIdAndActivityTypeOrderByCreatedAtDesc(
                        companyId,
                        taskId,
                        "COMMENT"
                )
                .stream()
                .map(this::mapActivity)
                .toList();
    }

    // ==========================================
    // GET COMPLETE TASK ACTIVITY HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<TaskActivityResponse> getActivities(
            Long projectId,
            Long taskId) {

        Long companyId = CompanyContext.getCompanyId();

        Project project = getProject(projectId, companyId);
        User currentUser = getCurrentUser();

        checkProjectAccess(project, currentUser);

        Task task = findTask(taskId, companyId, projectId);

        checkTaskVisibility(task, currentUser);

        return taskActivityRepository
                .findByCompanyIdAndTaskIdOrderByCreatedAtDesc(
                        companyId,
                        taskId
                )
                .stream()
                .map(this::mapActivity)
                .toList();
    }

    // ==========================================
    // FIND PROJECT
    // ==========================================

    private Project getProject(Long projectId, Long companyId) {

        return projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));
    }

    // ==========================================
    // FIND ACTIVE PROJECT
    // ==========================================

    private Project getActiveProject(Long projectId, Long companyId) {

        Project project = getProject(projectId, companyId);

        if (!"ACTIVE".equals(project.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot modify tasks in an archived project"
            );
        }

        return project;
    }

    // ==========================================
    // FIND TASK
    // ==========================================

    private Task findTask(
            Long taskId,
            Long companyId,
            Long projectId) {

        return taskRepository
                .findByIdAndCompanyIdAndProjectId(
                        taskId,
                        companyId,
                        projectId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Task not found"
                ));
    }

    // ==========================================
    // GET CURRENT LOGGED-IN USER
    // ==========================================

    private User getCurrentUser() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));
    }

    // ==========================================
    // CHECK PROJECT MEMBERSHIP
    // ==========================================

    private void checkProjectAccess(Project project, User user) {

        checkAllowedRole();

        if (isAdminOrManager()) {
            return;
        }

        boolean isMember =
                projectMemberRepository.existsByProjectIdAndUserId(
                        project.getId(),
                        user.getId()
                );

        if (!isMember) {

            throw new AccessDeniedException(
                    "You are not a member of this project"
            );
        }
    }

    // ==========================================
    // VALIDATE TASK ASSIGNEE
    // ==========================================

    private User getAssignee(Long assigneeId, Project project) {

        if (assigneeId == null) {
            return null;
        }

        User assignee = userRepository.findById(assigneeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Assignee not found"
                ));

        if (!"ACTIVE".equals(assignee.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Assignee is inactive"
            );
        }

        boolean isMember =
                projectMemberRepository.existsByProjectIdAndUserId(
                        project.getId(),
                        assigneeId
                );

        if (!isMember) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Assignee must be a member of this project"
            );
        }

        return assignee;
    }

    // ==========================================
    // GENERATE UNIQUE TASK KEY
    // ==========================================

    private String generateTaskKey(Long projectId, Long companyId) {

        Project lockedProject = projectRepository
                .findByIdAndCompanyIdForUpdate(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));

        Long nextNumber = lockedProject.getNextTaskNumber();

        lockedProject.setNextTaskNumber(nextNumber + 1);

        projectRepository.save(lockedProject);

        return lockedProject.getProjectKey() + "-" + nextNumber;
    }

    // ==========================================
    // ADMIN AND MANAGER CAN DELETE TASKS
    // ==========================================

    private void checkProjectManagementPermission() {

        checkAllowedRole();

        if (!isAdminOrManager()) {

            throw new AccessDeniedException(
                    "You are not allowed to delete tasks"
            );
        }
    }

    // ==========================================
    // SAVE TASK ACTIVITY
    // ==========================================

    private void recordActivity(
            Task task,
            User user,
            String type,
            String message) {

        TaskActivity activity = new TaskActivity();

        activity.setCompany(task.getCompany());
        activity.setTask(task);
        activity.setUser(user);
        activity.setActivityType(type);
        activity.setMessage(message);

        taskActivityRepository.save(activity);
    }

    // ==========================================
    // MAP ACTIVITY TO RESPONSE
    // ==========================================

    private TaskActivityResponse mapActivity(TaskActivity activity) {

        User user = activity.getUser();

        return new TaskActivityResponse(
                activity.getId(),
                activity.getTask().getId(),
                user.getId(),
                user.getFirstName() + " " + user.getLastName(),
                activity.getActivityType(),
                activity.getMessage(),
                activity.getCreatedAt()
        );
    }

    // ==========================================
    // MAP TASK TO RESPONSE
    // ==========================================

    private TaskResponse mapToResponse(Task task) {

        User assignee = task.getAssignee();
        User reporter = task.getReporter();

        return new TaskResponse(
                task.getId(),
                task.getTaskKey(),
                task.getCompany().getId(),
                task.getProject().getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                assignee == null ? null : assignee.getId(),
                assignee == null ? null :
                        assignee.getFirstName() + " " + assignee.getLastName(),
                reporter.getId(),
                reporter.getEmail(),
                task.getDueDate(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }

    // ==========================================
    // RECENT COMPANY ACTIVITIES
    // ==========================================

    @Transactional(readOnly = true)
    public List<TaskActivityResponse> getRecentCompanyActivities() {

        Long companyId = CompanyContext.getCompanyId();

        User currentUser = getCurrentUser();

        checkAllowedRole();

        boolean canViewAllActivities = isAdminOrManager();

        return taskActivityRepository
                .findTop50ByCompanyIdOrderByCreatedAtDesc(companyId)
                .stream()
                .filter(activity -> {

                    if (canViewAllActivities) {
                        return true;
                    }

                    Task task = activity.getTask();

                    return task.getAssignee() != null
                            && Objects.equals(
                            task.getAssignee().getId(),
                            currentUser.getId()
                    );
                })
                .limit(10)
                .map(this::mapActivity)
                .toList();
    }
}
