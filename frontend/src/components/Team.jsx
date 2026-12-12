
import { useEffect, useState } from "react";

import {
  Users,
  RefreshCw,
  Mail,
  ShieldCheck,
  UserCog,
  Power,
  Search,
  Filter,
  X,
} from "lucide-react";

import { employeeApi, teamApi } from "../services/api";

const getArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content || data?.data || data?.items || [];

export default function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const userRole = (
    localStorage.getItem("worksphereRole") || ""
  ).trim().toUpperCase();

  const isAdmin = userRole === "COMPANY_ADMIN";
  const isManager = userRole === "MANAGER";

  const currentUserId = localStorage.getItem("worksphereUserId");

  // Normalize both EmployeeResponse and TeamMemberResponse.
  const normalizeMember = (member) => {
    const user = member.user || member.employee || member;

    const firstName = user.firstName || "";
    const lastName = user.lastName || "";

    return {
      ...member,
      userId: user.userId ?? user.id ?? user.employeeId,
      firstName,
      lastName,
      fullName:
        user.fullName ||
        `${firstName} ${lastName}`.trim() ||
        "Team member",
      email: user.email || "",
      role: user.role || member.role || "EMPLOYEE",
      status: user.status || member.status || "ACTIVE",
      projectName: member.projectName || "",
      projectKey: member.projectKey || "",
    };
  };

  // Load the correct directory according to workspace role.
  const loadTeam = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = isAdmin
        ? await employeeApi.getAll()
        : await teamApi.getMyTeam();

      const data = getArray(response).map(normalizeMember);

      // TeamService may return the same colleague for multiple projects.
      // Show each user only once.
      const uniqueMembers = Array.from(
        new Map(
          data.map((member, index) => [
            String(member.userId ?? member.email ?? index),
            member,
          ])
        ).values()
      );

      setMembers(uniqueMembers);
    } catch (err) {
      console.error("TEAM LOAD ERROR:", err);
      setError(err.message || "Unable to load team members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  // Only Company Admin can update roles and status.
  const updateMember = async (member, updateType, value) => {
    if (!isAdmin) {
      setError("Only Company Admin can update employee details.");
      return;
    }

    const userId = member.userId;

    if (!userId) {
      setError("Unable to identify this team member.");
      return;
    }

    if (
      updateType === "status" &&
      String(userId) === String(currentUserId) &&
      value === "INACTIVE"
    ) {
      setError("You cannot deactivate your own account.");
      return;
    }

    try {
      setUpdatingId(userId);
      setError("");
      setMessage("");

      const updatedMember =
        updateType === "role"
          ? await employeeApi.updateRole(userId, value)
          : await employeeApi.updateStatus(userId, value);

      setMembers((previous) =>
        previous.map((item) =>
          String(item.userId) === String(userId)
            ? normalizeMember({
                ...item,
                ...updatedMember,
              })
            : item
        )
      );

      setMessage(
        updateType === "role"
          ? "Employee role updated successfully."
          : `Employee ${
              value === "ACTIVE" ? "activated" : "deactivated"
            } successfully.`
      );
    } catch (err) {
      console.error("TEAM UPDATE ERROR:", err);
      setError(err.message || "Unable to update team member.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredMembers = members.filter((member) => {
    const name = member.fullName.toLowerCase();
    const email = member.email.toLowerCase();
    const role = member.role.toUpperCase();
    const status = member.status.toUpperCase();
    const searchValue = search.trim().toLowerCase();

    return (
      (name.includes(searchValue) ||
        email.includes(searchValue)) &&
      (roleFilter === "ALL" || role === roleFilter) &&
      (statusFilter === "ALL" || status === statusFilter)
    );
  });

  const activeCount = members.filter(
    (member) => member.status === "ACTIVE"
  ).length;

  const inactiveCount = members.length - activeCount;

  const adminCount = members.filter(
    (member) => member.role === "COMPANY_ADMIN"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  const hasFilters =
    search !== "" ||
    roleFilter !== "ALL" ||
    statusFilter !== "ALL";

  return (
    <div className="page team-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>
            {isAdmin
              ? "Team Management"
              : isManager
                ? "Project Team"
                : "My Team"}
          </h1>
          <p className="page-subtitle">
            {isAdmin
              ? "Manage your people, roles and workspace access."
              : "View colleagues working with you on shared projects."}
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={loadTeam}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {!isAdmin && (
        <div className="team-member-note">
          <ShieldCheck size={17} />
          You can view colleagues from your shared projects.
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}

      <div className="team-stats-grid">
        <div className="team-stat-card">
          <div className="team-stat-icon total">
            <Users size={21} />
          </div>
          <div>
            <span>Total Members</span>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon active">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Active Members</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon inactive">
            <Power size={21} />
          </div>
          <div>
            <span>Inactive Members</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon admins">
            <UserCog size={21} />
          </div>
          <div>
            <span>Administrators</span>
            <h2>{adminCount}</h2>
          </div>
        </div>
      </div>

      <div className="team-directory">
        <div className="section-heading">
          <div>
            <h2>Team members</h2>
            <p>
              {filteredMembers.length} of {members.length} members
            </p>
          </div>
        </div>

        <div className="team-toolbar">
          <div className="team-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="team-filter">
            <Filter size={16} />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
              <option value="COMPANY_ADMIN">Admin</option>
            </select>
          </div>

          <div className="team-filter">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              className="team-clear-filters"
              onClick={clearFilters}
            >
              <X size={15} />
              Clear
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-state">
            Loading team members...
          </div>
        ) : filteredMembers.length > 0 ? (
          <div className="people-grid">
            {filteredMembers.map((member) => {
              const userId = member.userId;
              const role = member.role.toUpperCase();
              const status = member.status.toUpperCase();

              const isUpdating =
                String(updatingId) === String(userId);

              const isCurrentUser =
                String(userId) === String(currentUserId);

              return (
                <article
                  className="person-card team-person-card"
                  key={userId || member.email}
                >
                  <div className="team-person-header">
                    <div className="person-avatar">
                      {member.fullName.charAt(0).toUpperCase()}
                    </div>

                    <div className="team-person-info">
                      <h3>{member.fullName}</h3>
                      <span
                        className={`team-role-badge ${role.toLowerCase()}`}
                      >
                        {role.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="person-contact">
                    <Mail size={16} />
                    <span>
                      {member.email || "No email available"}
                    </span>
                  </div>

                  {member.projectName && (
                    <div className="person-contact">
                      <Users size={16} />
                      <span>
                        {member.projectName}
                        {member.projectKey
                          ? ` (${member.projectKey})`
                          : ""}
                      </span>
                    </div>
                  )}

                  <div className="team-card-footer">
                    <span
                      className={`person-status ${status.toLowerCase()}`}
                    >
                      <span className="status-dot"></span>
                      {status}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="team-admin-controls">
                      <div className="team-control-group">
                        <label>
                          <UserCog size={15} />
                          Employee Role
                        </label>

                        <select
                          value={role}
                          disabled={isUpdating}
                          onChange={(e) =>
                            updateMember(
                              member,
                              "role",
                              e.target.value
                            )
                          }
                        >
                          <option value="EMPLOYEE">Employee</option>
                          <option value="MANAGER">Manager</option>
                          <option value="COMPANY_ADMIN">
                            Company Admin
                          </option>
                        </select>
                      </div>

                      <button
                        type="button"
                        className={`team-status-button ${
                          status === "ACTIVE"
                            ? "deactivate-button"
                            : "activate-button"
                        }`}
                        disabled={
                          isUpdating ||
                          (isCurrentUser && status === "ACTIVE")
                        }
                        onClick={() =>
                          updateMember(
                            member,
                            "status",
                            status === "ACTIVE"
                              ? "INACTIVE"
                              : "ACTIVE"
                          )
                        }
                      >
                        <Power size={16} />
                        {isUpdating
                          ? "Updating..."
                          : status === "ACTIVE"
                            ? isCurrentUser
                              ? "Your Account"
                              : "Deactivate Member"
                            : "Activate Member"}
                      </button>
                    </div>
                  )}

                  {!isAdmin && (
                    <div className="team-member-note">
                      <ShieldCheck size={15} />
                      <span>Project teammate</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            {hasFilters
              ? "No members match your search or filters."
              : "No team members found in your shared projects."}
          </div>
        )}
      </div>
    </div>
  );
}
