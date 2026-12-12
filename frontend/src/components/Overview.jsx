
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  CheckSquare,
  Users,
  Clock3,
  ArrowUpRight,
  Activity,
  CircleCheck
} from "lucide-react";

import {
  projectApi,
  employeeApi,
  teamApi,
  taskApi
} from "../services/api";

const getArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content || data?.data || data?.items || [];

const label = (value) =>
  String(value || "Unknown")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function Overview() {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const userRole = localStorage.getItem("worksphereRole");

        // Company Admin can access the company-wide employee API.
        // Manager and Employee use their project team API.
        const teamPromise =
          userRole === "COMPANY_ADMIN"
            ? employeeApi.getAll()
            : teamApi.getMyTeam();

        const [projectData, teamData, activityData] =
          await Promise.all([
            projectApi.getAll(),
            teamPromise,
            taskApi.getRecentActivities()
          ]);

        const projectList = getArray(projectData);

        setProjects(projectList);
        setEmployees(getArray(teamData));
        setActivities(getArray(activityData));

        // Load tasks from the projects visible to the current user.
        const taskResults = await Promise.all(
          projectList.map((project) =>
            taskApi
              .getAll(project.projectId)
              .catch((err) => {
                console.error(
                  `Failed to load tasks for project ${project.projectId}:`,
                  err
                );
                return [];
              })
          )
        );

        setTasks(taskResults.flatMap(getArray));

      } catch (err) {
        console.error("DASHBOARD LOAD ERROR:", err);
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const completed = tasks.filter((task) =>
    ["DONE", "COMPLETED"].includes(
      String(task.status).toUpperCase()
    )
  ).length;

  const inProgress = tasks.filter((task) =>
    ["IN_PROGRESS", "IN PROGRESS"].includes(
      String(task.status).toUpperCase()
    )
  ).length;

  const todo = tasks.filter((task) =>
    ["TODO", "TO_DO"].includes(
      String(task.status).toUpperCase()
    )
  ).length;

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      tone: "purple",
      note: "Projects in your workspace"
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: CheckSquare,
      tone: "blue",
      note: "Tasks across your projects"
    },
    {
      title: "Team Members",
      value: employees.length,
      icon: Users,
      tone: "green",
      note: "People in your project teams"
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: Clock3,
      tone: "orange",
      note: "Tasks currently active"
    }
  ];

  if (loading) {
    return <div className="loading-state">Loading dashboard...</div>;
  }

  return (
    <div className="page">

      {/* PAGE HEADING */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Here’s what’s happening across your workspace.
          </p>
        </div>

        <Link to="/projects" className="primary-button">
          <FolderKanban size={17} />
          View projects
        </Link>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="stats-grid">
        {stats.map(({ title, value, icon: Icon, tone, note }) => (
          <div className="stat-card" key={title}>
            <div className="stat-card-top">
              <div>
                <p>{title}</p>
                <h2>{value}</h2>
              </div>

              <div className={`stat-icon ${tone}`}>
                <Icon size={22} />
              </div>
            </div>

            <span className="stat-description">
              {note}
            </span>
          </div>
        ))}
      </div>

      {/* PROJECTS AND TASK SUMMARY */}
      <div className="dashboard-grid">

        {/* RECENT PROJECTS */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Recent Projects</h2>
              <p>Your workspace projects</p>
            </div>

            <Link to="/projects" className="text-link">
              View all <ArrowUpRight size={15} />
            </Link>
          </div>

          {projects.length ? (
            <div className="dashboard-project-grid">
              {projects.slice(0, 4).map((project, index) => (
                <Link
                  to={`/projects/${project.projectId}`}
                  className="dashboard-project-item"
                  key={project.projectId}
                >
                  <div className="project-card-top">
                    <div className={`project-icon project-color-${index % 5}`}>
                      <FolderKanban size={20} />
                    </div>

                    <span className="project-status">
                      {label(project.status)}
                    </span>
                  </div>

                  <h3>{project.name}</h3>

                  <span className="project-key">
                    {project.projectKey}
                  </span>

                  <div className="project-card-footer">
                    <span>Open project</span>
                    <ArrowUpRight size={16} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No projects found.
            </div>
          )}
        </section>

        {/* TASK SUMMARY */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Task Summary</h2>
              <p>Current task progress</p>
            </div>

            <CircleCheck size={21} className="section-icon" />
          </div>

          <div className="completion-overview">
            <strong>
              {completed}
              <span> of {tasks.length} completed</span>
            </strong>

            <span>
              {tasks.length
                ? Math.round((completed / tasks.length) * 100)
                : 0}%
            </span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill progress-purple"
              style={{
                width: `${
                  tasks.length
                    ? (completed / tasks.length) * 100
                    : 0
                }%`
              }}
            />
          </div>

          {[
            ["To Do", todo, "progress-blue"],
            ["In Progress", inProgress, "progress-orange"],
            ["Completed", completed, "progress-green"]
          ].map(([name, count, color]) => (
            <div className="summary-row" key={name}>
              <div className="summary-label">
                <span>{name}</span>
                <strong>{count}</strong>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${color}`}
                  style={{
                    width: `${
                      tasks.length
                        ? (count / tasks.length) * 100
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* RECENT TASKS */}
      <section className="content-card dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recent Tasks</h2>
            <p>Tasks from your projects</p>
          </div>

          <Link to="/tasks" className="text-link">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        {tasks.length ? (
          <div className="dashboard-task-grid">
            {tasks.slice(0, 6).map((task) => (
              <div
                className="dashboard-task-card"
                key={task.taskId}
              >
                <div className="dashboard-task-card-top">
                  <span className="task-key-label">
                    {task.taskKey || `TASK-${task.taskId}`}
                  </span>

                  <span
                    className={`task-status-badge status-${String(
                      task.status || "todo"
                    ).toLowerCase().replaceAll("_", "-")}`}
                  >
                    {label(task.status)}
                  </span>
                </div>

                <h3>{task.title || task.name}</h3>

                <div className="task-badges">
                  <span
                    className={`task-priority-badge priority-${String(
                      task.priority || "medium"
                    ).toLowerCase()}`}
                  >
                    {label(task.priority || "Medium")} priority
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No tasks found.
          </div>
        )}
      </section>

      {/* RECENT ACTIVITY */}
      <section className="content-card dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Latest updates in your workspace</p>
          </div>

          <Activity size={21} className="section-icon" />
        </div>

        {activities.length ? (
          <div className="dashboard-activity-grid">
            {activities.slice(0, 6).map((activity, index) => (
              <div
                className="dashboard-activity-card"
                key={activity.id || index}
              >
                <div className="activity-icon">
                  <Activity size={17} />
                </div>

                <div>
                  <strong>
                    {activity.description ||
                      activity.action ||
                      activity.message ||
                      "Workspace activity"}
                  </strong>

                  <p>
                    {activity.userName ||
                      activity.actorName ||
                      "Team member"}
                  </p>

                  <span>
                    {activity.createdAt
                      ? new Date(activity.createdAt).toLocaleString()
                      : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No recent activity.
          </div>
        )}
      </section>

    </div>
  );
}
