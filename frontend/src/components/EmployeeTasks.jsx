
import { useEffect, useState } from "react";
import {
  CheckSquare,
  RefreshCw,
  Search,
  Clock,
  CheckCircle2,
  ListTodo,
  Filter,
} from "lucide-react";
import { projectApi, taskApi } from "../services/api";

const getArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content || data?.data || [];

const statuses = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

const formatStatus = (status = "") =>
  status.replaceAll("_", " ");

export default function EmployeeTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      setRefreshing(true);
      setError("");

      const projectResponse = await projectApi.getAll();
      const projects = getArray(projectResponse);

      const responses = await Promise.all(
        projects.map((project) =>
          taskApi.getAll(project.projectId ?? project.id)
        )
      );

      setTasks(responses.flatMap(getArray));
    } catch (err) {
      setError(err.message || "Unable to load your tasks.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function changeStatus(task, newStatus) {
    const projectId = task.projectId;
    const taskId = task.taskId;

    if (!projectId || !taskId || task.status === newStatus) return;

    try {
      setUpdatingId(taskId);
      setError("");

      const updated = await taskApi.updateStatus(
        projectId,
        taskId,
        newStatus
      );

      setTasks((current) =>
        current.map((item) =>
          item.taskId === taskId
            ? { ...item, status: updated?.status || newStatus }
            : item
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    } finally {
      setUpdatingId(null);
    }
  }

  const todo = tasks.filter((task) => task.status === "TODO").length;
  const inProgress = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;
  const inReview = tasks.filter(
    (task) => task.status === "IN_REVIEW"
  ).length;
  const done = tasks.filter((task) => task.status === "DONE").length;

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      filter === "ALL" || task.status === filter;

    const matchesSearch =
      `${task.title || ""} ${task.taskKey || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="employee-loading">
        <div className="employee-spinner" />
        <p>Loading your tasks...</p>
      </div>
    );
  }

  return (
    <div className="employee-page employee-tasks-page">

      <section className="employee-tasks-hero">
        <div>
          <span className="employee-projects-eyebrow">
            <CheckSquare size={14} />
            MY WORKSPACE
          </span>

          <h1>My Tasks</h1>
          <p>
            Organize your assigned work and keep your task
            progress up to date.
          </p>
        </div>

        <button
          className="employee-project-refresh"
          onClick={loadTasks}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "employee-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </section>

      {error && (
        <div className="employee-error">
          {error}
          <button onClick={loadTasks}>Try again</button>
        </div>
      )}

      {/* Task Statistics */}
      <section className="employee-task-stats">
        <div className="employee-task-stat">
          <span className="task-stat-icon blue">
            <ListTodo size={20} />
          </span>
          <div>
            <small>Total Tasks</small>
            <h2>{tasks.length}</h2>
          </div>
        </div>

        <div className="employee-task-stat">
          <span className="task-stat-icon orange">
            <Clock size={20} />
          </span>
          <div>
            <small>In Progress</small>
            <h2>{inProgress}</h2>
          </div>
        </div>

        <div className="employee-task-stat">
          <span className="task-stat-icon purple">
            <Filter size={20} />
          </span>
          <div>
            <small>In Review</small>
            <h2>{inReview}</h2>
          </div>
        </div>

        <div className="employee-task-stat">
          <span className="task-stat-icon green">
            <CheckCircle2 size={20} />
          </span>
          <div>
            <small>Completed</small>
            <h2>{done}</h2>
          </div>
        </div>
      </section>

      {/* Task List */}
      <section className="employee-panel employee-task-main-panel">
        <div className="employee-panel-heading">
          <div>
            <h2>Assigned to Me</h2>
            <p>Tasks assigned to your account</p>
          </div>

          <span className="employee-count">
            {filteredTasks.length} Tasks
          </span>
        </div>

        {/* Search and Filters */}
        <div className="employee-task-toolbar">
          <div className="employee-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
            />
          </div>

          <select
            className="employee-task-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="ALL">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="employee-empty">
            <CheckSquare size={34} />
            <p>
              {tasks.length === 0
                ? "Tasks assigned to you will appear here."
                : "No tasks match your search or filter."}
            </p>
          </div>
        ) : (
          <div className="employee-task-list">
            {filteredTasks.map((task) => (
              <article
                className="employee-task-card"
                key={task.taskId}
              >
                <div className="employee-task-main">
                  <div className="employee-task-description">
                    <small>
                      {task.taskKey || `Task #${task.taskId}`}
                    </small>

                    <h3>{task.title}</h3>

                    <p>
                      {task.description ||
                        "No description provided."}
                    </p>
                  </div>

                  <span
                    className={`employee-status ${String(
                      task.status
                    ).toLowerCase()}`}
                  >
                    {formatStatus(task.status)}
                  </span>
                </div>

                <div className="employee-task-footer">
                  <div className="employee-task-metadata">
                    <span>
                      Priority: <strong>{task.priority || "MEDIUM"}</strong>
                    </span>

                    <span>
                      Due: <strong>{task.dueDate || "Not set"}</strong>
                    </span>
                  </div>

                  <label className="employee-status-control">
                    <span>
                      {updatingId === task.taskId
                        ? "Saving..."
                        : "Update status"}
                    </span>

                    <select
                      value={task.status || "TODO"}
                      disabled={updatingId === task.taskId}
                      onChange={(event) =>
                        changeStatus(task, event.target.value)
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
