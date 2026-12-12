
import { useEffect, useMemo, useState } from "react";

import {
  Users,
  RefreshCw,
  Mail,
  Search,
  FolderKanban,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { teamApi } from "../services/api";

export default function EmployeeTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadTeam = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await teamApi.getMyTeam();

      const data = Array.isArray(response)
        ? response
        : response?.content || response?.data || [];

      // Group projects under each unique colleague.
      const uniqueMembers = new Map();

      data.forEach((member) => {
        const userId = member.userId;

        if (!userId) return;

        if (!uniqueMembers.has(userId)) {
          uniqueMembers.set(userId, {
            userId,
            firstName: member.firstName,
            lastName: member.lastName,
            email: member.email,
            projects: [],
          });
        }

        const existing = uniqueMembers.get(userId);

        const projectExists = existing.projects.some(
          (project) => project.projectKey === member.projectKey
        );

        if (!projectExists) {
          existing.projects.push({
            projectName: member.projectName,
            projectKey: member.projectKey,
            projectRole: member.projectRole,
          });
        }
      });

      setMembers(Array.from(uniqueMembers.values()));
    } catch (err) {
      console.error("MY TEAM ERROR:", err);
      setError(err.message || "Unable to load your team.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const filteredMembers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return members;

    return members.filter((member) => {
      const name =
        `${member.firstName || ""} ${member.lastName || ""}`
          .trim()
          .toLowerCase();

      const email = (member.email || "").toLowerCase();

      const projects = member.projects
        .map((project) => project.projectName)
        .join(" ")
        .toLowerCase();

      return (
        name.includes(searchValue) ||
        email.includes(searchValue) ||
        projects.includes(searchValue)
      );
    });
  }, [members, search]);

  return (
    <div className="page employee-team-page">

      {/* HEADER */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">PEOPLE / MY TEAM</p>
          <h1>My Team</h1>
          <p className="page-subtitle">
            Stay connected with the people you collaborate with.
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={loadTeam}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* INTRODUCTION */}
      <div className="team-hero">
        <div className="team-hero-icon">
          <Users size={28} />
        </div>

        <div>
          <h2>Your Project Team</h2>
          <p>
            Discover colleagues working alongside you
            across your projects.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="team-stats-grid">

        <div className="team-stat-card">
          <div className="team-stat-icon total">
            <Users size={21} />
          </div>

          <div>
            <span>Team Members</span>
            <h2>{loading ? "--" : members.length}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon active">
            <FolderKanban size={21} />
          </div>

          <div>
            <span>Shared Projects</span>
            <h2>
              {loading
                ? "--"
                : new Set(
                    members.flatMap((member) =>
                      member.projects.map(
                        (project) => project.projectKey
                      )
                    )
                  ).size}
            </h2>
          </div>
        </div>
      </div>

      {/* TEAM DIRECTORY */}
      <div className="team-directory">

        <div className="section-heading">
          <div>
            <h2>Team Members</h2>
            <p>
              {loading
                ? "Loading colleagues..."
                : `${filteredMembers.length} of ${members.length} colleagues`}
            </p>
          </div>
        </div>

        {/* SEARCH */}
        <div className="team-toolbar">
          <div className="team-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, email or project..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="loading-state">
            Loading your team members...
          </div>
        ) : filteredMembers.length > 0 ? (

          <div className="people-grid">

            {filteredMembers.map((member) => {
              const name =
                `${member.firstName || ""} ${member.lastName || ""}`
                  .trim() || "Team member";

              const initials = name
                .split(" ")
                .map((part) => part.charAt(0))
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <article
                  className="person-card team-person-card"
                  key={member.userId}
                >

                  {/* MEMBER HEADER */}
                  <div className="team-person-header">
                    <div className="person-avatar">
                      {initials}
                    </div>

                    <div className="team-person-info">
                      <h3>{name}</h3>

                      <span className="team-role-badge employee">
                        <ShieldCheck size={12} />
                        Project Colleague
                      </span>
                    </div>
                  </div>

                  {/* EMAIL */}
                  <div className="person-contact">
                    <Mail size={16} />
                    <span>{member.email}</span>
                  </div>

                  {/* PROJECTS */}
                  <div className="team-member-projects">
                    <div className="team-project-heading">
                      <FolderKanban size={16} />
                      <span>
                        Shared Projects ({member.projects.length})
                      </span>
                    </div>

                    <div className="team-project-list">
                      {member.projects.map((project) => (
                        <div
                          className="team-project-item"
                          key={project.projectKey}
                        >
                          <div>
                            <strong>{project.projectName}</strong>
                            <span>{project.projectKey}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* FOOTER */}
                  <div className="team-card-footer">
                    <span className="team-member-note">
                      <UserRound size={15} />
                      Workspace colleague
                    </span>
                  </div>

                </article>
              );
            })}

          </div>

        ) : (
          <div className="empty-state">
            {search
              ? "No colleagues match your search."
              : "You don't have any shared project colleagues yet."}
          </div>
        )}

      </div>
    </div>
  );
}
