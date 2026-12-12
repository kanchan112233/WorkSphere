
import { useEffect, useState } from "react";
import {
  Users,
  RefreshCw,
  Search,
  Mail,
  UserRound,
} from "lucide-react";

import { employeeApi, teamApi } from "../services/api";

const getArray = (data) =>
  Array.isArray(data)
    ? data
    : data?.content || data?.data || data?.items || [];

const avatarColors = [
  "blue",
  "purple",
  "green",
  "orange",
  "pink",
  "cyan",
];

export default function Colleagues() {
  const userRole = localStorage.getItem("worksphereRole");
  const isAdmin = userRole === "COMPANY_ADMIN";

  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEmployees();
  }, []);

  async function loadEmployees() {
    try {
      setRefreshing(true);
      setError("");

      // Admin can see the company directory.
      // Manager and Employee can see only their project team.
      const response = isAdmin
        ? await employeeApi.getAll()
        : await teamApi.getMyTeam();

      setEmployees(getArray(response));
    } catch (err) {
      console.error("Load colleagues error:", err);
      setError(err.message || "Unable to load colleagues.");
      setEmployees([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const filtered = employees.filter((employee) => {
    const name =
      `${employee.firstName || ""} ${employee.lastName || ""}`.trim();

    return `${name} ${employee.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="employee-loading">
        <div className="employee-spinner" />
        <p>Loading colleagues...</p>
      </div>
    );
  }

  return (
    <div className="employee-page employee-colleagues-page">

      {/* Header */}
      <section className="employee-tasks-hero">
        <div>
          <span className="employee-projects-eyebrow">
            <Users size={14} />
            PEOPLE & CONNECTIONS
          </span>

          <h1>Colleagues</h1>

          <p>
            {isAdmin
              ? "Discover people in your company and find their contact information."
              : "Discover colleagues who work with you on shared projects."}
          </p>
        </div>

        <button
          className="employee-project-refresh"
          onClick={loadEmployees}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "employee-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="employee-error">
          {error}
          <button onClick={loadEmployees}>Try again</button>
        </div>
      )}

      {/* Overview */}
      <section className="employee-colleague-overview">
        <span className="employee-colleague-overview-icon">
          <Users size={23} />
        </span>

        <div>
          <small>
            {isAdmin ? "Company employees" : "Project colleagues"}
          </small>
          <h2>{employees.length}</h2>
        </div>
      </section>

      {/* Search */}
      <div className="employee-colleague-search">
        <Search size={18} />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search colleagues by name or email..."
        />

        <span>{filtered.length} results</span>
      </div>

      {/* Colleague Grid */}
      {filtered.length === 0 ? (
        <div className="employee-panel employee-empty-state">
          <Users size={36} />
          <h2>
            {employees.length === 0
              ? "No colleagues available"
              : "No colleagues found"}
          </h2>
          <p>
            {employees.length === 0
              ? "Colleagues from your shared projects will appear here."
              : "Try another name or email address."}
          </p>
        </div>
      ) : (
        <div className="employee-colleague-grid">
          {filtered.map((employee, index) => {
            const name =
              `${employee.firstName || ""} ${employee.lastName || ""}`
                .trim();

            const initials = name
              .split(" ")
              .filter(Boolean)
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            const color =
              avatarColors[index % avatarColors.length];

            const active =
              String(employee.status || "ACTIVE").toUpperCase() ===
              "ACTIVE";

            return (
              <article
                className="employee-colleague-card"
                key={employee.userId ?? employee.id ?? index}
              >
                <div className="employee-colleague-card-top">
                  <div className={`employee-colleague-avatar ${color}`}>
                    {initials || <UserRound size={25} />}
                  </div>

                  <span
                    className={`employee-colleague-status ${
                      active ? "active" : "inactive"
                    }`}
                  >
                    <i />
                    {employee.status || "ACTIVE"}
                  </span>
                </div>

                <h3>{name || "Employee"}</h3>

                <div className="employee-colleague-email">
                  <Mail size={14} />
                  <span>
                    {employee.email || "No email available"}
                  </span>
                </div>

                <div className="employee-colleague-card-footer">
                  <span>Project colleague</span>
                  <Users size={16} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
