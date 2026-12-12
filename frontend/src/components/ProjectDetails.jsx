
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  CalendarDays,
  UserRound,
  FolderKanban,
  Archive,
  RefreshCw,
  X,
  ListTodo,
  CheckCircle2,
  Clock3,
  CircleDashed,
  Users,
  Mail,
  Hash,
  UserPlus,
  UserMinus,
} from "lucide-react";

import {
  projectApi,
  taskApi,
  employeeApi,
  projectMemberApi,
} from "../services/api";

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getArray = (data) => {
  if (Array.isArray(data)) return data;

  return data?.content || data?.data || data?.items || [];
};

const pretty = (value) =>
  String(value || "Unknown")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const getUserId = (person) =>
  person?.userId ?? person?.id ?? person?.employeeId ?? null;

const getName = (person) => {
  const fullName = [
    person?.firstName,
    person?.lastName,
  ].filter(Boolean).join(" ").trim();

  return fullName || person?.fullName || person?.email || "Employee";
};

export default function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);

  const [creatingTask, setCreatingTask] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState(null);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "TODO",
    assigneeId: "",
    dueDate: "",
  });

  // Load project and tasks
  const loadProjectDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectData, taskData] = await Promise.all([
        projectApi.getById(projectId),
        taskApi.getAll(projectId),
      ]);

      setProject(projectData);
      setTasks(getArray(taskData));
    } catch (err) {
      console.error("LOAD PROJECT ERROR:", err);
      setError(err.message || "Unable to load project details.");
    } finally {
      setLoading(false);
    }
  };

  // Load project members
  const loadProjectMembers = async () => {
    try {
      setLoadingMembers(true);

      const data = await projectMemberApi.getAll(projectId);
      setMembers(getArray(data));
    } catch (err) {
      console.error("LOAD PROJECT MEMBERS ERROR:", err);
      setError(err.message || "Unable to load project members.");
    } finally {
      setLoadingMembers(false);
    }
  };

  // Load company employees
  const loadEmployees = async () => {
    try {
      const data = await employeeApi.getAll();
      setEmployees(getArray(data));
    } catch (err) {
      console.error("LOAD EMPLOYEES ERROR:", err);
      setError(err.message || "Unable to load employees.");
    }
  };

  // Load all page data
  const loadAllData = async () => {
    await Promise.all([
      loadProjectDetails(),
      loadProjectMembers(),
      loadEmployees(),
    ]);
  };

  useEffect(() => {
    loadAllData();
  }, [projectId]);

  // Form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setTaskForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create task
  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!taskForm.title.trim()) {
      setError("Task title is required.");
      return;
    }

    // Prevent past due dates
    if (taskForm.dueDate && taskForm.dueDate < getTodayDate()) {
      setError("Due date cannot be earlier than today.");
      return;
    }

    try {
      setCreatingTask(true);
      setError("");
      setSuccess("");

      const requestData = {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        priority: taskForm.priority,
        status: taskForm.status,
        assigneeId: taskForm.assigneeId
          ? Number(taskForm.assigneeId)
          : null,
        dueDate: taskForm.dueDate || null,
      };

      const result = await taskApi.create(projectId, requestData);

      console.log("CREATE TASK RESPONSE:", result);

      setTaskForm({
        title: "",
        description: "",
        priority: "MEDIUM",
        status: "TODO",
        assigneeId: "",
        dueDate: "",
      });

      setShowTaskForm(false);
      setSuccess("Task created successfully.");

      await loadProjectDetails();
    } catch (err) {
      console.error("CREATE TASK ERROR:", err);
      setError(err.message || "Unable to create task.");
    } finally {
      setCreatingTask(false);
    }
  };

  // Add employee to project
  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!selectedEmployeeId) {
      setError("Please select an employee.");
      return;
    }

    try {
      setAddingMember(true);
      setError("");
      setSuccess("");

      await projectMemberApi.add(projectId, {
        userId: Number(selectedEmployeeId),
      });

      setSelectedEmployeeId("");
      setShowMemberForm(false);
      setSuccess("Employee added to project successfully.");

      await loadProjectMembers();
    } catch (err) {
      console.error("ADD PROJECT MEMBER ERROR:", err);
      setError(err.message || "Unable to add project member.");
    } finally {
      setAddingMember(false);
    }
  };

  // Remove employee from project
  const handleRemoveMember = async (member) => {
    const userId = getUserId(member);

    if (!userId) {
      setError("Employee ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Remove ${getName(member)} from this project?`
    );

    if (!confirmed) return;

    try {
      setRemovingMemberId(userId);
      setError("");
      setSuccess("");

      await projectMemberApi.remove(projectId, userId);

      setSuccess(`${getName(member)} removed from the project.`);

      await loadProjectMembers();
    } catch (err) {
      console.error("REMOVE PROJECT MEMBER ERROR:", err);
      setError(err.message || "Unable to remove project member.");
    } finally {
      setRemovingMemberId(null);
    }
  };

  // Archive project
  const handleArchiveProject = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to archive this project?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await projectApi.archive(projectId);
      navigate("/projects");
    } catch (err) {
      console.error("ARCHIVE PROJECT ERROR:", err);
      setError(err.message || "Unable to archive project.");
    }
  };

  // Employees who are not already project members
  const availableEmployees = employees.filter((employee) => {
    const employeeId = getUserId(employee);

    return (
      employeeId &&
      !members.some(
        (member) => Number(getUserId(member)) === Number(employeeId)
      )
    );
  });

  // Status classes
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

  // Priority classes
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

  // Date formatting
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

  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((task) => task.status === "TODO").length;
  const progressTasks = tasks.filter((task) => task.status === "IN_PROGRESS").length;
  const completedTasks = tasks.filter((task) => task.status === "DONE").length;

  if (loading) {
    return (
      <div className="loading-state">
        <RefreshCw className="loading-icon" size={24} />
        <p>Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <FolderKanban size={32} />
          <h3>Project not found</h3>
          <p>{error || "The project may have been removed or is unavailable."}</p>

          <button
            className="secondary-button"
            onClick={() => navigate("/projects")}
          >
            <ArrowLeft size={16} />
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* HEADER */}
      <div className="project-details-header">
        <div className="project-details-heading">
          <button
            className="back-button"
            onClick={() => navigate("/projects")}
          >
            <ArrowLeft size={17} />
            Back to Projects
          </button>

          <div className="project-title-row">
            <div className="project-title-icon">
              <FolderKanban size={24} />
            </div>

            <div>
              <span className="project-key">{project.projectKey}</span>
              <h1>{project.name}</h1>
              <p>Project workspace and task management</p>
            </div>
          </div>
        </div>

        <div className="page-header-actions">
          <button
            className="secondary-button"
            onClick={loadAllData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowTaskForm(true);
            }}
          >
            <Plus size={17} />
            Create Task
          </button>

          <button
            className="archive-button"
            onClick={handleArchiveProject}
          >
            <Archive size={16} />
            Archive
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* PROJECT OVERVIEW */}
      <section className="content-card project-overview-card">
        <div className="section-heading">
          <div>
            <h2>Project Overview</h2>
            <p>Basic information about this project.</p>
          </div>

          <span className={`status-badge ${getStatusClass(project.status)}`}>
            {pretty(project.status)}
          </span>
        </div>

        <p className="project-overview-description">
          {project.description || "No project description available."}
        </p>

        <div className="project-metadata-grid">
          <div className="metadata-item">
            <span>Project Key</span>
            <strong>{project.projectKey || "—"}</strong>
          </div>

          <div className="metadata-item">
            <span>Created By</span>
            <strong>{project.createdByEmail || "—"}</strong>
          </div>

          <div className="metadata-item">
            <span>Created At</span>
            <strong>{formatDate(project.createdAt)}</strong>
          </div>

          <div className="metadata-item">
            <span>Last Updated</span>
            <strong>{formatDate(project.updatedAt)}</strong>
          </div>
        </div>
      </section>

      {/* TASK STATISTICS */}
      <div className="project-stats-grid">
        <div className="project-stat-card stat-purple">
          <div className="project-stat-icon"><ListTodo size={21} /></div>
          <div><span>Total Tasks</span><h2>{totalTasks}</h2></div>
        </div>

        <div className="project-stat-card stat-orange">
          <div className="project-stat-icon"><CircleDashed size={21} /></div>
          <div><span>To Do</span><h2>{todoTasks}</h2></div>
        </div>

        <div className="project-stat-card stat-blue">
          <div className="project-stat-icon"><Clock3 size={21} /></div>
          <div><span>In Progress</span><h2>{progressTasks}</h2></div>
        </div>

        <div className="project-stat-card stat-green">
          <div className="project-stat-icon"><CheckCircle2 size={21} /></div>
          <div><span>Completed</span><h2>{completedTasks}</h2></div>
        </div>
      </div>

      {/* PROJECT TEAM */}
      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Project Team</h2>
            <p>
              {members.length} members assigned to this project.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowMemberForm(true);
            }}
          >
            <UserPlus size={16} />
            Add Members
          </button>
        </div>

        {loadingMembers ? (
          <div className="loading-state">
            <RefreshCw size={20} className="loading-icon" />
            Loading project members...
          </div>
        ) : members.length > 0 ? (
          <div className="people-grid">
            {members.map((member) => {
              const userId = getUserId(member);
              const name = getName(member);

              return (
                <article className="person-card" key={member.memberId || userId}>
                  <div className="person-card-top">
                    <div className="person-avatar">
                      {name.charAt(0).toUpperCase()}
                    </div>

                    <span className="person-status active">
                      {pretty(member.role || "PROJECT_MEMBER")}
                    </span>
                  </div>

                  <h3>{name}</h3>

                  <div className="person-contact">
                    <Hash size={15} />
                    <span>Employee ID: <strong>{userId ?? "N/A"}</strong></span>
                  </div>

                  <div className="person-contact">
                    <Mail size={15} />
                    <span>{member.email || "No email available"}</span>
                  </div>

                  <div className="person-contact">
                    <UserRound size={15} />
                    <span>Joined: {formatDate(member.joinedAt)}</span>
                  </div>

                  <div className="project-member-actions">
                    <button
                      className="member-remove-button"
                      onClick={() => handleRemoveMember(member)}
                      disabled={removingMemberId === userId}
                    >
                      <UserMinus size={15} />
                      {removingMemberId === userId ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state compact-empty-state">
            <Users size={28} />
            <h3>No project members yet</h3>
            <p>Add employees to this project so they can be assigned tasks.</p>
            <button
              className="primary-button"
              onClick={() => setShowMemberForm(true)}
            >
              <UserPlus size={16} />
              Add First Member
            </button>
          </div>
        )}
      </section>

      {/* PROJECT TASKS */}
      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Project Tasks</h2>
            <p>Manage and track tasks in this project.</p>
          </div>

          <button
            className="primary-button"
            onClick={() => {
              setError("");
              setShowTaskForm(true);
            }}
          >
            <Plus size={16} />
            Add Task
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state compact-empty-state">
            <div className="empty-state-icon"><ListTodo size={28} /></div>
            <h3>No tasks yet</h3>
            <p>Create a task to start tracking project work.</p>

            <button
              className="primary-button"
              onClick={() => setShowTaskForm(true)}
            >
              <Plus size={16} />
              Create First Task
            </button>
          </div>
        ) : (
          <div className="project-task-grid">
            {tasks.map((task) => (
              <article className="project-task-card" key={task.taskId}>
                <div className="project-task-top">
                  <span className="task-key-label">
                    {task.taskKey || `TASK-${task.taskId}`}
                  </span>

                  <span className={`status-badge ${getStatusClass(task.status)}`}>
                    {pretty(task.status)}
                  </span>
                </div>

                <h3>{task.title}</h3>

                <p className="project-task-description">
                  {task.description || "No description provided."}
                </p>

                <div className="project-task-details">
                  <div>
                    <span className="task-detail-label">ASSIGNEE</span>
                    <span className="assignee-cell">
                      <UserRound size={15} />
                      {task.assigneeName || "Unassigned"}
                    </span>
                  </div>

                  <div>
                    <span className="task-detail-label">DUE DATE</span>
                    <span className="date-cell">
                      <CalendarDays size={14} />
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                </div>

                <div className="project-task-footer">
                  <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                    {pretty(task.priority || "MEDIUM")}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ADD MEMBER MODAL */}
      {showMemberForm && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!addingMember) setShowMemberForm(false);
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Add Project Member</h2>
                <p>Select an employee from your company.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                disabled={addingMember}
                onClick={() => setShowMemberForm(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label>Select Employee *</label>

                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  required
                >
                  <option value="">Choose an employee</option>

                  {availableEmployees.map((employee) => {
                    const userId = getUserId(employee);

                    return (
                      <option key={userId} value={userId}>
                        {getName(employee)} — ID: {userId}
                      </option>
                    );
                  })}
                </select>

                {availableEmployees.length === 0 && (
                  <p className="form-help-text">
                    No available employees to add. All loaded employees may
                    already be members of this project.
                  </p>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={addingMember}
                  onClick={() => setShowMemberForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={addingMember || !selectedEmployeeId}
                >
                  {addingMember ? "Adding..." : "Add to Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {showTaskForm && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!creatingTask) setShowTaskForm(false);
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Create New Task</h2>
                <p>Add a task to {project.name}.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                disabled={creatingTask}
                onClick={() => setShowTaskForm(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter task title"
                  value={taskForm.title}
                  onChange={handleChange}
                  maxLength={200}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Describe this task..."
                  value={taskForm.description}
                  onChange={handleChange}
                  rows={3}
                  maxLength={5000}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    name="priority"
                    value={taskForm.priority}
                    onChange={handleChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={taskForm.status}
                    onChange={handleChange}
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
              </div>

              {/* ASSIGNEE DROPDOWN */}
              <div className="form-group">
                <label>Assign To</label>

                <select
                  name="assigneeId"
                  value={taskForm.assigneeId}
                  onChange={handleChange}
                >
                  <option value="">Unassigned</option>

                  {members.map((member) => {
                    const userId = getUserId(member);

                    return (
                      <option key={userId} value={userId}>
                        {getName(member)} — ID: {userId}
                      </option>
                    );
                  })}
                </select>

                {members.length === 0 && (
                  <p className="form-help-text">
                    Add project members before assigning tasks.
                  </p>
                )}
              </div>

              {/* DUE DATE WITH VALIDATION */}
              <div className="form-group">
                <label>Due Date</label>

                <input
                  type="date"
                  name="dueDate"
                  value={taskForm.dueDate}
                  min={getTodayDate()}
                  onChange={handleChange}
                />

              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={creatingTask}
                  onClick={() => setShowTaskForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={creatingTask}
                >
                  {creatingTask ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
