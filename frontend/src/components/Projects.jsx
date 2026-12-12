
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  FolderKanban,
  RefreshCw,
  X,
  ArrowUpRight,
  CalendarDays,
  UserRound,
  Archive,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";

import { projectApi, employeeApi } from "../services/api";

export default function Projects() {
  const navigate = useNavigate();

  const userRole = localStorage.getItem("worksphereRole");
  const isAdmin = userRole === "COMPANY_ADMIN";
  const isManager = userRole === "MANAGER";
  const canViewArchived = isAdmin || isManager;

  const currentUserId = localStorage.getItem("worksphereUserId");
  const currentUserName =
    localStorage.getItem("worksphereFullName") || "My Account";

  const [projects, setProjects] = useState([]);
  const [archivedProjects, setArchivedProjects] = useState([]);
  const [managers, setManagers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [loadingArchived, setLoadingArchived] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  const [creating, setCreating] = useState(false);
  const [restoringId, setRestoringId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    projectKey: "",
    description: "",
    managerId: "",
  });

  // Load active projects
  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectApi.getAll();

      setProjects(
        Array.isArray(data)
          ? data
          : data?.content || data?.data || data?.items || []
      );
    } catch (err) {
      console.error("Load projects error:", err);
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  // Load archived projects
  const loadArchivedProjects = async () => {
    if (!canViewArchived) return;

    try {
      setLoadingArchived(true);
      setError("");

      const data = await projectApi.getArchived();

      setArchivedProjects(
        Array.isArray(data)
          ? data
          : data?.content || data?.data || data?.items || []
      );
    } catch (err) {
      console.error("Load archived projects error:", err);
      setError(err.message || "Unable to load archived projects.");
    } finally {
      setLoadingArchived(false);
    }
  };

  // Load Managers for Admin
  const loadManagers = async () => {
    if (!isAdmin) return;

    try {
      setLoadingManagers(true);

      const data = await employeeApi.getAll();

      const employees = Array.isArray(data)
        ? data
        : data?.content || data?.data || data?.items || [];

      setManagers(
        employees.filter(
          (employee) =>
            employee.role === "MANAGER" &&
            employee.status === "ACTIVE"
        )
      );
    } catch (err) {
      console.error("Load managers error:", err);
      setError("Unable to load Managers.");
    } finally {
      setLoadingManagers(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Open archived projects
  const openArchivedProjects = async () => {
    setShowArchived(true);
    setSuccess("");
    await loadArchivedProjects();
  };

  // Back to active projects
  const backToProjects = () => {
    setShowArchived(false);
    setError("");
    setSuccess("");
  };

  // Open create form
  const openCreateForm = async () => {
    setError("");
    setSuccess("");

    setFormData({
      name: "",
      projectKey: "",
      description: "",
      managerId: "",
    });

    setShowForm(true);

    if (isAdmin) {
      await loadManagers();
    }
  };

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "projectKey"
          ? value.toUpperCase().replace(/\s/g, "")
          : value,
    }));
  };

  // Create project
  const handleCreateProject = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const projectKey = formData.projectKey.trim();

    if (!name || !projectKey) {
      setError("Project name and project key are required.");
      return;
    }

    if (isAdmin && !formData.managerId) {
      setError("Please select a Project Lead.");
      return;
    }

    try {
      setCreating(true);

      const payload = {
        name,
        projectKey,
        description: formData.description.trim(),
      };

      if (isAdmin) {
        payload.managerId = Number(formData.managerId);
      }

      await projectApi.create(payload);

      setShowForm(false);
      setSuccess("Project created successfully!");

      await loadProjects();
    } catch (err) {
      console.error("Create project error:", err);
      setError(err.message || "Unable to create project.");
    } finally {
      setCreating(false);
    }
  };

  // Restore archived project
  const handleRestoreProject = async (projectId) => {
    if (!canViewArchived) return;

    if (!window.confirm("Are you sure you want to restore this project?")) {
      return;
    }

    try {
      setRestoringId(projectId);
      setError("");
      setSuccess("");

      await projectApi.restore(projectId);

      setSuccess("Project restored successfully!");

      await Promise.all([
        loadArchivedProjects(),
        loadProjects(),
      ]);
    } catch (err) {
      console.error("Restore project error:", err);
      setError(err.message || "Unable to restore project.");
    } finally {
      setRestoringId(null);
    }
  };

  // Status class
  const getStatusClass = (status) => {
    switch (String(status || "").toUpperCase()) {
      case "ACTIVE":
        return "status-active";
      case "COMPLETED":
        return "status-done";
      case "ARCHIVED":
        return "status-archived";
      default:
        return "status-todo";
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getFullName = (person) =>
    `${person.firstName || ""} ${person.lastName || ""}`.trim();

  return (
    <div className="page-container">

      {/* HEADER */}
      <div className="page-header">
        <div>
          <span className="page-eyebrow">WORKSPACE</span>
          <h1>Projects</h1>
          <p>Organize your work and keep your team moving forward.</p>
        </div>

        <div className="page-header-actions">
          <button
            className="secondary-button"
            onClick={
              showArchived
                ? loadArchivedProjects
                : loadProjects
            }
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canViewArchived && (
            <button
              className="secondary-button"
              onClick={
                showArchived
                  ? backToProjects
                  : openArchivedProjects
              }
            >
              {showArchived ? (
                <>
                  <ArrowLeft size={16} />
                  Back to Projects
                </>
              ) : (
                <>
                  <Archive size={16} />
                  Archived Projects
                </>
              )}
            </button>
          )}

          {!showArchived && (
            <button
              className="primary-button"
              onClick={openCreateForm}
            >
              <Plus size={17} />
              Create Project
            </button>
          )}
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* ACTIVE PROJECTS */}
      {!showArchived && (
        <>
          <div className="project-summary-card">
            <div className="project-summary-icon">
              <FolderKanban size={23} />
            </div>

            <div>
              <span>Total Projects</span>
              <h2>{projects.length}</h2>
              <p>Projects available in your workspace</p>
            </div>
          </div>

          <div className="section-heading">
            <div>
              <h2>All Projects</h2>
              <p>Explore and manage your workspace projects.</p>
            </div>

            <span className="results-count">
              {projects.length} projects
            </span>
          </div>

          {loading ? (
            <div className="loading-state">
              <RefreshCw className="loading-icon" size={24} />
              <p>Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <FolderKanban size={30} />
              </div>

              <h3>No projects yet</h3>
              <p>Create your first project to start organizing your work.</p>

              <button
                className="primary-button"
                onClick={openCreateForm}
              >
                <Plus size={16} />
                Create your first project
              </button>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((project) => (
                <article
                  className="project-card"
                  key={project.projectId}
                  onClick={() =>
                    navigate(`/projects/${project.projectId}`)
                  }
                >
                  <div className="project-card-top">
                    <div className="project-card-icon">
                      <FolderKanban size={21} />
                    </div>

                    <span
                      className={`status-badge ${getStatusClass(
                        project.status
                      )}`}
                    >
                      {project.status?.replaceAll("_", " ") || "ACTIVE"}
                    </span>
                  </div>

                  <div className="project-card-content">
                    <span className="project-key">
                      {project.projectKey}
                    </span>

                    <h3>{project.name}</h3>

                    <p>
                      {project.description ||
                        "No project description has been added yet."}
                    </p>
                  </div>

                  <div className="project-card-footer">
                    <span>
                      <CalendarDays size={14} />
                      {formatDate(project.createdAt)}
                    </span>

                    <button
                      className="project-open-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/projects/${project.projectId}`);
                      }}
                      aria-label={`Open ${project.name}`}
                    >
                      <ArrowUpRight size={18} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* ARCHIVED PROJECTS */}
      {showArchived && (
        <>
          <div className="section-heading">
            <div>
              <h2>Archived Projects</h2>
              <p>View and restore your archived projects.</p>
            </div>

            <span className="results-count">
              {archivedProjects.length} projects
            </span>
          </div>

          {loadingArchived ? (
            <div className="loading-state">
              <RefreshCw className="loading-icon" size={24} />
              <p>Loading archived projects...</p>
            </div>
          ) : archivedProjects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Archive size={30} />
              </div>

              <h3>No archived projects</h3>
              <p>Archived projects you are allowed to view will appear here.</p>

              <button
                className="secondary-button"
                onClick={backToProjects}
              >
                <ArrowLeft size={16} />
                Back to Projects
              </button>
            </div>
          ) : (
            <div className="projects-grid">
              {archivedProjects.map((project) => (
                <article
                  className="project-card"
                  key={project.projectId}
                >
                  <div className="project-card-top">
                    <div className="project-card-icon">
                      <Archive size={21} />
                    </div>

                    <span className="status-badge status-archived">
                      ARCHIVED
                    </span>
                  </div>

                  <div className="project-card-content">
                    <span className="project-key">
                      {project.projectKey}
                    </span>

                    <h3>{project.name}</h3>

                    <p>
                      {project.description ||
                        "No project description has been added yet."}
                    </p>
                  </div>

                  <div className="project-card-footer">
                    <span>
                      <CalendarDays size={14} />
                      {formatDate(project.createdAt)}
                    </span>

                    {/* Admin AND Manager can restore */}
                    {(isAdmin || isManager) && (
                      <button
                        className="secondary-button"
                        disabled={restoringId === project.projectId}
                        onClick={() =>
                          handleRestoreProject(project.projectId)
                        }
                      >
                        <RotateCcw size={15} />
                        {restoringId === project.projectId
                          ? "Restoring..."
                          : "Restore"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* CREATE PROJECT MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!creating) setShowForm(false);
          }}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Create New Project</h2>
                <p>Add a project to your workspace.</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setShowForm(false)}
                disabled={creating}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Website Development"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Project Key *</label>
                <input
                  type="text"
                  name="projectKey"
                  placeholder="e.g. WEB"
                  value={formData.projectKey}
                  onChange={handleChange}
                  required
                />
                <small>
                  A short unique code used to identify project tasks.
                </small>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Describe what this project is about..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              {isAdmin && (
                <div className="form-group">
                  <label>
                    <UserRound
                      size={15}
                      style={{
                        display: "inline",
                        marginRight: "6px",
                      }}
                    />
                    Select Project Lead *
                  </label>

                  <select
                    name="managerId"
                    value={formData.managerId}
                    onChange={handleChange}
                    required
                    disabled={loadingManagers}
                  >
                    <option value="">
                      {loadingManagers
                        ? "Loading Managers..."
                        : "Select yourself or a Manager"}
                    </option>

                    <option value={currentUserId}>
                      {currentUserName} (Company Admin)
                    </option>

                    {managers.map((manager) => (
                      <option
                        key={manager.userId}
                        value={manager.userId}
                      >
                        {getFullName(manager)} ({manager.email})
                      </option>
                    ))}
                  </select>

                  <small>
                    Select yourself or an active Manager to lead this project.
                  </small>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={creating || (isAdmin && loadingManagers)}
                >
                  {creating ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
