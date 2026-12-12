
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckSquare,
  RefreshCw,
  ArrowUpRight,
  CalendarDays,
  UserRound,
} from "lucide-react";

import { projectApi, taskApi } from "../services/api";

const getArray = (data) => {
  if (Array.isArray(data)) return data;

  return (
    data?.content ||
    data?.data ||
    data?.items ||
    []
  );
};

const pretty = (value) =>
  String(value || "Unknown")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not set";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks from all projects
  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");

      // First load all projects
      const projectData = await projectApi.getAll();
      const projectList = getArray(projectData);

      setProjects(projectList);

      // Then load tasks for every project
      const results = await Promise.all(
        projectList.map(async (project) => {
          const data = await taskApi.getAll(
            project.projectId
          );

          return getArray(data).map((task) => ({
            ...task,
            projectId: project.projectId,
            projectName: project.name,
            projectKey: project.projectKey,
          }));
        })
      );

      // Combine all project tasks
      setTasks(results.flat());

    } catch (err) {
      console.error("LOAD TASKS ERROR:", err);

      setError(
        err.message || "Unable to load tasks."
      );

      setTasks([]);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Filter tasks
  const filtered =
    filter === "ALL"
      ? tasks
      : tasks.filter(
          (task) =>
            String(task.status).toUpperCase() === filter
        );

  // Status styling
  const getStatusClass = (status) => {
    switch (String(status).toUpperCase()) {
      case "DONE":
        return "status-done";

      case "IN_PROGRESS":
        return "status-progress";

      case "IN_REVIEW":
        return "status-review";

      default:
        return "status-todo";
    }
  };

  // Priority styling
  const getPriorityClass = (priority) => {
    switch (String(priority).toUpperCase()) {
      case "URGENT":
        return "priority-urgent";

      case "HIGH":
        return "priority-high";

      case "LOW":
        return "priority-low";

      default:
        return "priority-medium";
    }
  };

  return (
    <div className="page-container">

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            WORK MANAGEMENT
          </span>

          <h1>Tasks</h1>

          <p>
            Track work across all your projects.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={loadTasks}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* PROJECT COUNT */}
      {!loading && !error && (
        <div className="task-summary">
          <span>
            Total Projects: <strong>{projects.length}</strong>
          </span>

          <span>
            Total Tasks: <strong>{tasks.length}</strong>
          </span>
        </div>
      )}

      {/* FILTER SECTION */}
      <div className="task-filter-section">

        <div className="filter-bar">
          {[
            "ALL",
            "TODO",
            "IN_PROGRESS",
            "IN_REVIEW",
            "DONE",
          ].map((status) => (
            <button
              key={status}
              className={`filter-button ${
                filter === status ? "filter-active" : ""
              }`}
              onClick={() => setFilter(status)}
            >
              {status === "ALL"
                ? "All Tasks"
                : pretty(status)}
            </button>
          ))}
        </div>

        <span className="muted-count">
          {filtered.length} tasks
        </span>

      </div>

      {/* LOADING */}
      {loading ? (
        <div className="loading-state">
          <RefreshCw
            className="loading-icon"
            size={23}
          />

          <p>Loading tasks...</p>
        </div>

      ) : error ? (
        <div className="empty-state">
          <CheckSquare size={28} />

          <h3>Unable to load tasks</h3>

          <p>{error}</p>

          <button
            className="primary-button"
            onClick={loadTasks}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>

      ) : filtered.length > 0 ? (

        /* TASK CARDS */
        <div className="dashboard-task-grid">

          {filtered.map((task) => (
            <article
              className="dashboard-task-card"
              key={`${task.projectId}-${task.taskId}`}
            >

              <div className="dashboard-task-card-top">

                <span className="task-key-label">
                  {task.taskKey ||
                    `TASK-${task.taskId}`}
                </span>

                <span
                  className={`status-badge ${getStatusClass(
                    task.status
                  )}`}
                >
                  {pretty(task.status)}
                </span>

              </div>

              <h3>
                {task.title || task.name}
              </h3>

              <p className="project-description">
                {task.description ||
                  "No description provided."}
              </p>

              {/* PRIORITY */}
              <div className="task-badges">
                <span
                  className={`priority-badge ${getPriorityClass(
                    task.priority
                  )}`}
                >
                  {pretty(task.priority || "MEDIUM")} Priority
                </span>
              </div>

              {/* PROJECT */}
              <div className="task-card-project">

                <span>Project</span>

                <Link to={`/projects/${task.projectId}`}>
                  {task.projectKey || task.projectName}
                </Link>

              </div>

              {/* TASK INFORMATION */}
              <div className="dashboard-task-meta">

                <span>
                  <UserRound size={14} />

                  {task.assigneeName ||
                    "Unassigned"}
                </span>

                <span>
                  <CalendarDays size={14} />

                  {formatDate(task.dueDate)}
                </span>

              </div>

              {/* TASK DETAILS */}
              <Link
                to={`/projects/${task.projectId}/tasks/${task.taskId}`}
                className="task-details-link"
              >
                View Task Details

                <ArrowUpRight size={16} />
              </Link>

            </article>
          ))}

        </div>

      ) : (

        /* EMPTY STATE */
        <div className="empty-state">

          <CheckSquare size={28} />

          <h3>No tasks found</h3>

          <p>
            There are no tasks available for this filter.
          </p>

          {filter !== "ALL" && (
            <button
              className="secondary-button"
              onClick={() => setFilter("ALL")}
            >
              View All Tasks
            </button>
          )}

        </div>
      )}

    </div>
  );
}
