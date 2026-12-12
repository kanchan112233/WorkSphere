
import { useEffect, useState } from "react";
import {
  FolderKanban,
  RefreshCw,
  ArrowUpRight,
  BriefcaseBusiness,
  Layers3,
  CheckCircle2,
} from "lucide-react";
import { projectApi } from "../services/api";

const getArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content || data?.data || [];

const getInitials = (name = "Project") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const projectColors = [
  "blue",
  "purple",
  "orange",
  "green",
  "pink",
  "cyan",
];

export default function EmployeeProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setRefreshing(true);
      setError("");

      const response = await projectApi.getAll();
      setProjects(getArray(response));
    } catch (err) {
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const activeProjects = projects.filter(
    (project) =>
      String(project.status || "ACTIVE").toUpperCase() === "ACTIVE"
  ).length;

  if (loading) {
    return (
      <div className="employee-loading">
        <div className="employee-spinner" />
        <p>Loading your projects...</p>
      </div>
    );
  }

  return (
    <div className="employee-page employee-projects-page">

      {/* Page Header */}
      <section className="employee-projects-hero">
        <div>
          <span className="employee-projects-eyebrow">
            <BriefcaseBusiness size={14} />
            YOUR WORKSPACE
          </span>

          <h1>My Projects</h1>

          <p>
            Explore your projects, stay connected with your team,
            and keep track of your work.
          </p>
        </div>

        <button
          className="employee-project-refresh"
          onClick={loadProjects}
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
          <button onClick={loadProjects}>Try again</button>
        </div>
      )}

      {/* Project Overview */}
      <section className="employee-project-overview">
        <div className="employee-project-overview-card">
          <span className="employee-project-overview-icon blue">
            <FolderKanban size={21} />
          </span>

          <div>
            <small>Total Projects</small>
            <h2>{projects.length}</h2>
          </div>
        </div>

        <div className="employee-project-overview-card">
          <span className="employee-project-overview-icon green">
            <CheckCircle2 size={21} />
          </span>

          <div>
            <small>Active Projects</small>
            <h2>{activeProjects}</h2>
          </div>
        </div>

        <div className="employee-project-overview-card">
          <span className="employee-project-overview-icon purple">
            <Layers3 size={21} />
          </span>

          <div>
            <small>My Memberships</small>
            <h2>{projects.length}</h2>
          </div>
        </div>
      </section>

      {/* Projects Heading */}
      <div className="employee-project-section-heading">
        <div>
          <h2>All Projects</h2>
          <p>Projects you are a member of</p>
        </div>

        <span>{projects.length} Projects</span>
      </div>

      {/* Project Cards */}
      {projects.length === 0 ? (
        <div className="employee-panel employee-empty-state">
          <FolderKanban size={38} />
          <h2>No projects found</h2>
          <p>You haven't been added to any projects yet.</p>
        </div>
      ) : (
        <div className="employee-project-grid">
          {projects.map((project, index) => {
            const id = project.projectId ?? project.id;

            const name =
              project.name ||
              project.projectName ||
              project.projectKey ||
              "Untitled Project";

            const status = String(
              project.status || "ACTIVE"
            ).toUpperCase();

            const color =
              projectColors[index % projectColors.length];

            return (
              <article
                className="employee-project-card"
                key={id}
              >
                <div className="employee-project-card-top">
                  <span className={`employee-project-icon ${color}`}>
                    {getInitials(name)}
                  </span>

                  <span
                    className={`employee-project-status ${
                      status.toLowerCase()
                    }`}
                  >
                    <i />
                    {status}
                  </span>
                </div>

                <div className="employee-project-card-content">
                  <h3>{name}</h3>

                  <p>
                    {project.description ||
                      "No project description available."}
                  </p>
                </div>

                <div className="employee-project-card-footer">
                  <span>
                    <FolderKanban size={14} />
                    {project.projectKey || "PROJECT"}
                  </span>

                  <span className="employee-project-arrow">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
