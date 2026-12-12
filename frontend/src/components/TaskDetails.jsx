
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  UserRound,
  FolderKanban,
  Pencil,
  Trash2,
  RefreshCw,
  MessageSquare,
  Activity,
  Save,
  X,
} from "lucide-react";

import { projectApi, taskApi } from "../services/api";

const getArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content || data?.data || data?.items || [];

const pretty = (value) =>
  String(value || "Unknown")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Get today's date in local YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function TaskDetails() {
  const { projectId, taskId } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [project, setProject] = useState(null);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editing, setEditing] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [addingComment, setAddingComment] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    assigneeId: "",
    dueDate: "",
  });

  const todayDate = getTodayDate();

  // LOAD TASK, PROJECT, COMMENTS AND ACTIVITIES
  const loadTaskDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        taskResult,
        projectResult,
        commentsResult,
        activitiesResult,
      ] = await Promise.allSettled([
        taskApi.getById(projectId, taskId),
        projectApi.getById(projectId),
        taskApi.getComments(projectId, taskId),
        taskApi.getActivities(projectId, taskId),
      ]);

      if (taskResult.status === "rejected") {
        throw taskResult.reason;
      }

      const taskData = taskResult.value;

      setTask(taskData);

      if (projectResult.status === "fulfilled") {
        setProject(projectResult.value);
      }

      setComments(
        commentsResult.status === "fulfilled"
          ? getArray(commentsResult.value)
          : []
      );

      setActivities(
        activitiesResult.status === "fulfilled"
          ? getArray(activitiesResult.value)
          : []
      );

      setForm({
        title: taskData.title || "",
        description: taskData.description || "",
        status: taskData.status || "TODO",
        priority: taskData.priority || "MEDIUM",
        assigneeId: taskData.assigneeId ?? "",
        dueDate: taskData.dueDate
          ? String(taskData.dueDate).slice(0, 10)
          : "",
      });
    } catch (err) {
      setError(err.message || "Unable to load task details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaskDetails();
  }, [projectId, taskId]);

  // HANDLE FORM INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "dueDate" && value && value < getTodayDate()) {
      setError("Due date cannot be earlier than today.");
    } else {
      setError("");
    }
  };

  // UPDATE TASK
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    // Validate due date before submitting
    if (form.dueDate && form.dueDate < getTodayDate()) {
      setError("Due date cannot be earlier than today.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        assigneeId: form.assigneeId
          ? Number(form.assigneeId)
          : null,
        dueDate: form.dueDate || null,
      };

      await taskApi.update(projectId, taskId, payload);

      setEditing(false);
      setSuccess("Task updated successfully.");

      await loadTaskDetails();
    } catch (err) {
      setError(err.message || "Unable to update task.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE TASK
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");

      await taskApi.delete(projectId, taskId);

      navigate(`/projects/${projectId}`);
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  };

  // ADD COMMENT
  const handleAddComment = async (e) => {
    e.preventDefault();

    const trimmedComment = commentText.trim();

    if (!trimmedComment) {
      setError("Please enter a comment.");
      return;
    }

    try {
      setAddingComment(true);
      setError("");
      setSuccess("");

      await taskApi.addComment(projectId, taskId, {
        message: trimmedComment,
      });

      setCommentText("");
      setSuccess("Comment added successfully.");

      const updatedComments = await taskApi.getComments(
        projectId,
        taskId
      );

      setComments(getArray(updatedComments));
    } catch (err) {
      setError(err.message || "Unable to add comment.");
    } finally {
      setAddingComment(false);
    }
  };

  // STATUS CSS CLASS
  const statusClass = (status) => {
    switch (status) {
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

  // PRIORITY CSS CLASS
  const priorityClass = (priority) => {
    switch (priority) {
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

  // LOADING STATE
  if (loading) {
    return (
      <div className="task-details-loading">
        <RefreshCw size={24} className="loading-icon" />
        <p>Loading task details...</p>
      </div>
    );
  }

  // TASK NOT FOUND
  if (!task) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <h3>Task not found</h3>
          <p>{error || "This task may no longer be available."}</p>

          <Link
            className="secondary-button"
            to={`/projects/${projectId}`}
          >
            <ArrowLeft size={16} />
            Back to Project
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* PAGE HEADER */}
      <div className="task-details-header">
        <div>
          <Link
            to={`/projects/${projectId}`}
            className="back-button"
          >
            <ArrowLeft size={16} />
            Back to Project
          </Link>

          <span className="task-key-label">
            {task.taskKey || `TASK-${task.taskId || task.id}`}
          </span>

          <h1 className="task-details-title">
            {task.title || task.name}
          </h1>

          <p className="task-details-subtitle">
            {project?.name || "Project"} · Task details
          </p>
        </div>

        <div className="task-details-actions">
          {!editing && (
            <>
              <button
                className="secondary-button"
                onClick={() => {
                  setEditing(true);
                  setError("");
                  setSuccess("");
                }}
              >
                <Pencil size={15} />
                Edit Task
              </button>

              <button
                className="archive-button"
                onClick={handleDelete}
              >
                <Trash2 size={15} />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>

          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="task-details-layout">

        <main className="task-details-main">

          {/* TASK INFORMATION */}
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>Task Information</h2>
                <p>Details and current progress of this task.</p>
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleUpdate}>

                <div className="form-group">
                  <label>Task Title *</label>

                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    rows={4}
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row">

                  <div className="form-group">
                    <label>Status</label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="IN_REVIEW">In Review</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Priority</label>

                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>

                </div>

                <div className="form-row">

                  <div className="form-group">
                    <label>Assignee ID</label>

                    <input
                      type="number"
                      name="assigneeId"
                      min="1"
                      value={form.assigneeId}
                      onChange={handleChange}
                      placeholder="Optional user ID"
                    />
                  </div>

                  <div className="form-group">
                    <label>Due Date</label>

                    <input
                      type="date"
                      className="form-control"
                      name="dueDate"
                      value={form.dueDate}
                      min={todayDate}
                      onChange={handleChange}
                    />

                    <small className="text-muted">
                      You can select today or a future date only.
                    </small>
                  </div>

                </div>

                <div className="modal-actions">

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setEditing(false);
                      setError("");

                      setForm({
                        title: task.title || "",
                        description: task.description || "",
                        status: task.status || "TODO",
                        priority: task.priority || "MEDIUM",
                        assigneeId: task.assigneeId ?? "",
                        dueDate: task.dueDate
                          ? String(task.dueDate).slice(0, 10)
                          : "",
                      });
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={saving}
                  >
                    <Save size={15} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                </div>
              </form>
            ) : (
              <>
                <div className="task-info-badges">

                  <span
                    className={`status-badge ${statusClass(task.status)}`}
                  >
                    {pretty(task.status)}
                  </span>

                  <span
                    className={`priority-badge ${priorityClass(task.priority)}`}
                  >
                    {pretty(task.priority)} Priority
                  </span>

                </div>

                <div className="task-description-block">
                  <h3>Description</h3>

                  <p>
                    {task.description || "No description provided."}
                  </p>
                </div>
              </>
            )}
          </section>

          {/* COMMENTS */}
          <section className="content-card">

            <div className="section-heading">
              <div>
                <h2>
                  <MessageSquare size={18} />
                  Comments
                </h2>

                <p>Discuss updates related to this task.</p>
              </div>

              <span className="results-count">
                {comments.length} comments
              </span>
            </div>

            <form
              className="comment-form"
              onSubmit={handleAddComment}
            >
              <textarea
                rows={3}
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={3000}
              />

              <button
                className="primary-button"
                type="submit"
                disabled={addingComment || !commentText.trim()}
              >
                {addingComment ? "Posting..." : "Post Comment"}
              </button>
            </form>

            <div className="task-comments-list">
              {comments.length ? (
                comments.map((comment, index) => (
                  <article
                    className="task-comment-card"
                    key={comment.commentId || comment.id || index}
                  >
                    <div className="comment-avatar">
                      <UserRound size={17} />
                    </div>

                    <div className="comment-content">

                      <div className="comment-heading">
                        <strong>
                          {comment.userName ||
                            comment.authorName ||
                            comment.createdBy ||
                            "Team member"}
                        </strong>

                        <span>
                          {formatDate(
                            comment.createdAt || comment.createdDate
                          )}
                        </span>
                      </div>

                      <p>
                        {comment.message ||
                          comment.content ||
                          comment.comment ||
                          ""}
                      </p>

                    </div>
                  </article>
                ))
              ) : (
                <p className="task-section-empty">
                  No comments yet. Start the conversation.
                </p>
              )}
            </div>

          </section>

          {/* ACTIVITY HISTORY */}
          <section className="content-card">

            <div className="section-heading">
              <div>
                <h2>
                  <Activity size={18} />
                  Activity History
                </h2>

                <p>Recent updates made to this task.</p>
              </div>
            </div>

            {activities.length ? (
              <div className="task-activity-list">

                {activities.map((activity, index) => (
                  <div
                    className="task-activity-item"
                    key={activity.activityId || activity.id || index}
                  >
                    <div className="activity-dot" />

                    <div>
                      <strong>
                        {activity.description ||
                          activity.action ||
                          activity.activityType ||
                          "Task updated"}
                      </strong>

                      <p>
                        {activity.userName ||
                          activity.actorName ||
                          "Team member"}
                        {" · "}
                        {formatDate(
                          activity.createdAt || activity.timestamp
                        )}
                      </p>
                    </div>
                  </div>
                ))}

              </div>
            ) : (
              <p className="task-section-empty">
                No activity history available.
              </p>
            )}

          </section>

        </main>

        {/* SIDEBAR */}
        <aside className="task-details-sidebar">

          <section className="content-card">
            <h2>Task Properties</h2>

            <div className="task-property">
              <span>Status</span>

              <strong>
                <span
                  className={`status-badge ${statusClass(task.status)}`}
                >
                  {pretty(task.status)}
                </span>
              </strong>
            </div>

            <div className="task-property">
              <span>Priority</span>

              <strong>
                <span
                  className={`priority-badge ${priorityClass(task.priority)}`}
                >
                  {pretty(task.priority)}
                </span>
              </strong>
            </div>

            <div className="task-property">
              <span>Assignee</span>

              <strong>
                <UserRound size={14} />
                {task.assigneeName || "Unassigned"}
              </strong>
            </div>

            <div className="task-property">
              <span>Due Date</span>

              <strong>
                <CalendarDays size={14} />
                {formatDate(task.dueDate)}
              </strong>
            </div>

            <div className="task-property">
              <span>Created</span>
              <strong>{formatDate(task.createdAt)}</strong>
            </div>

            <div className="task-property">
              <span>Last Updated</span>
              <strong>{formatDate(task.updatedAt)}</strong>
            </div>

          </section>

          {/* PROJECT INFORMATION */}
          <section className="content-card task-project-sidebar">

            <h2>Project</h2>

            <div className="task-project-icon">
              <FolderKanban size={21} />
            </div>

            <h3>{project?.name || "Project"}</h3>

            <p>{project?.projectKey || "Project workspace"}</p>

            <Link
              to={`/projects/${projectId}`}
              className="secondary-button"
            >
              View Project
            </Link>

          </section>

        </aside>

      </div>
    </div>
  );
}
