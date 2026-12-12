
package com.worksphere.worksphere.controller;

import com.worksphere.worksphere.dto.TaskRequest;
import com.worksphere.worksphere.dto.TaskResponse;
import com.worksphere.worksphere.dto.TaskCommentRequest;
import com.worksphere.worksphere.dto.TaskActivityResponse;
import com.worksphere.worksphere.dto.UpdateTaskStatusRequest;

import com.worksphere.worksphere.service.TaskService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/projects/{projectId}/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    // CREATE TASK
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse createTask(
            @PathVariable Long projectId,
            @Valid @RequestBody TaskRequest request) {

        return taskService.createTask(projectId, request);
    }

    // GET PROJECT TASKS
    @GetMapping
    public List<TaskResponse> getProjectTasks(
            @PathVariable Long projectId) {

        return taskService.getProjectTasks(projectId);
    }

    // GET TASK BY ID
    @GetMapping("/{taskId}")
    public TaskResponse getTaskById(
            @PathVariable Long projectId,
            @PathVariable Long taskId) {

        return taskService.getTaskById(projectId, taskId);
    }

    // UPDATE TASK DETAILS - ADMIN AND MANAGER
    @PutMapping("/{taskId}")
    public TaskResponse updateTask(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody TaskRequest request) {

        return taskService.updateTask(
                projectId,
                taskId,
                request
        );
    }

    // UPDATE TASK STATUS ONLY
    @PatchMapping("/{taskId}/status")
    public TaskResponse updateTaskStatus(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusRequest request) {

        return taskService.updateTaskStatus(
                projectId,
                taskId,
                request.getStatus()
        );
    }

    // DELETE TASK - ADMIN AND MANAGER
    @DeleteMapping("/{taskId}")
    public Map<String, String> deleteTask(
            @PathVariable Long projectId,
            @PathVariable Long taskId) {

        taskService.deleteTask(projectId, taskId);

        return Map.of(
                "message",
                "Task deleted successfully"
        );
    }

    // ADD COMMENT
    @PostMapping("/{taskId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public TaskActivityResponse addComment(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody TaskCommentRequest request) {

        return taskService.addComment(
                projectId,
                taskId,
                request
        );
    }

    // GET COMMENTS
    @GetMapping("/{taskId}/comments")
    public List<TaskActivityResponse> getComments(
            @PathVariable Long projectId,
            @PathVariable Long taskId) {

        return taskService.getComments(
                projectId,
                taskId
        );
    }

    // GET TASK ACTIVITY HISTORY
    @GetMapping("/{taskId}/activities")
    public List<TaskActivityResponse> getActivities(
            @PathVariable Long projectId,
            @PathVariable Long taskId) {

        return taskService.getActivities(
                projectId,
                taskId
        );
    }
}
