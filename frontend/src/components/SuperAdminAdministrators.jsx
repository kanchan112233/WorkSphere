
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Plus,
  Search,
  RefreshCw,
  Building2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";

const BASE = "http://localhost:8080/api/v1/super-admin";

function SuperAdminAdministrators() {
  const navigate = useNavigate();

  const [administrators, setAdministrators] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    companyId: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const request = async (url, options = {}) => {
    const token = localStorage.getItem("worksphereToken");

    const response = await fetch(`${BASE}${url}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message || data?.error || "Something went wrong."
      );
    }

    return data;
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [adminData, companyData] = await Promise.all([
        request("/administrators"),
        request("/companies"),
      ]);

      setAdministrators(Array.isArray(adminData) ? adminData : []);
      setCompanies(Array.isArray(companyData) ? companyData : []);
    } catch (err) {
      setError(err.message || "Unable to load administrators.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const createAdministrator = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await request("/administrators", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          companyId: Number(form.companyId),
        }),
      });

      setSuccess("Administrator created successfully.");

      setForm({
        companyId: "",
        firstName: "",
        lastName: "",
        email: "",
        password: "",
      });

      setShowModal(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to create administrator.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (admin) => {
    const newStatus =
      admin.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    if (
      !window.confirm(
        `Are you sure you want to ${
          newStatus === "ACTIVE" ? "activate" : "deactivate"
        } this administrator?`
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await request(
        `/administrators/${admin.membershipId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: newStatus }),
        }
      );

      setSuccess(
        `Administrator ${
          newStatus === "ACTIVE" ? "activated" : "deactivated"
        } successfully.`
      );

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update administrator.");
    }
  };

  const filteredAdministrators = administrators.filter((admin) => {
    const value = search.toLowerCase();

    return (
      admin.fullName?.toLowerCase().includes(value) ||
      admin.email?.toLowerCase().includes(value) ||
      admin.companyName?.toLowerCase().includes(value)
    );
  });

  const activeCount = administrators.filter(
    (admin) => admin.status === "ACTIVE"
  ).length;

  const inactiveCount = administrators.filter(
    (admin) => admin.status !== "ACTIVE"
  ).length;

  return (
    <div className="sa-admins-page">

      {/* TOP BRAND HEADER */}
      <header className="sa-admins-topbar">
        <div className="sa-admins-brand">
          <div className="sa-admins-brand-icon">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h2>WorkSphere</h2>
            <span>SUPER ADMINISTRATION</span>
          </div>
        </div>

        <div className="sa-admins-topbar-user">
          <span className="sa-admins-online-dot"></span>
          Super Admin
        </div>
      </header>

      {/* NAVIGATION */}
      <nav className="sa-admins-navigation">
        <button
          onClick={() => navigate("/super-admin/dashboard")}
          className="sa-admins-nav-link"
        >
          <LayoutDashboard size={17} />
          Dashboard
        </button>

        <span className="sa-admins-nav-divider">/</span>

        <button className="sa-admins-nav-link active">
          <Users size={17} />
          Administrators
        </button>
      </nav>

      {/* MAIN CONTENT */}
      <main className="sa-admins-content">

        <div className="sa-admins-header">
          <div>
            <span className="sa-admins-eyebrow">
              PLATFORM MANAGEMENT
            </span>

            <h1>Administrator Management</h1>

            <p>
              Manage company administrator accounts across all
              WorkSphere companies.
            </p>
          </div>

          <button
            className="sa-admins-primary-btn"
            onClick={() => {
              setError("");
              setShowModal(true);
            }}
          >
            <Plus size={18} />
            Add Administrator
          </button>
        </div>

        {error && (
          <div className="sa-admins-alert error">{error}</div>
        )}

        {success && (
          <div className="sa-admins-alert success">{success}</div>
        )}

        {/* STATISTICS */}
        <section className="sa-admins-stats">

          <div className="sa-admins-stat-card">
            <div className="sa-admins-stat-icon purple">
              <Users size={22} />
            </div>
            <div>
              <span>Total Administrators</span>
              <h2>{administrators.length}</h2>
            </div>
          </div>

          <div className="sa-admins-stat-card">
            <div className="sa-admins-stat-icon green">
              <UserCheck size={22} />
            </div>
            <div>
              <span>Active Memberships</span>
              <h2>{activeCount}</h2>
            </div>
          </div>

          <div className="sa-admins-stat-card">
            <div className="sa-admins-stat-icon orange">
              <UserX size={22} />
            </div>
            <div>
              <span>Inactive Memberships</span>
              <h2>{inactiveCount}</h2>
            </div>
          </div>

        </section>

        {/* ADMINISTRATOR TABLE */}
        <section className="sa-admins-table-card">

          <div className="sa-admins-table-header">
            <div>
              <h2>All Administrators</h2>
              <p>Company administrator accounts and assignments</p>
            </div>

            <div className="sa-admins-table-controls">
              <div className="sa-admins-search">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search administrators..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <button
                className="sa-admins-refresh"
                onClick={loadData}
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="sa-admins-empty">
              Loading administrators...
            </div>
          ) : filteredAdministrators.length === 0 ? (
            <div className="sa-admins-empty">
              <Users size={34} />
              <h3>No administrators found</h3>
              <p>Add an administrator or try another search.</p>
            </div>
          ) : (
            <div className="sa-admins-table-wrapper">
              <table className="sa-admins-table">
                <thead>
                  <tr>
                    <th>Administrator</th>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAdministrators.map((admin) => (
                    <tr key={admin.membershipId}>
                      <td>
                        <div className="sa-admins-person">
                          <div className="sa-admins-avatar">
                            {admin.fullName?.charAt(0)?.toUpperCase() || "A"}
                          </div>

                          <div>
                            <strong>{admin.fullName}</strong>
                            <span>{admin.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="sa-admins-company">
                          <Building2 size={16} />
                          {admin.companyName}
                        </div>
                      </td>

                      <td>
                        <span className="sa-admins-role">
                          <ShieldCheck size={14} />
                          Company Admin
                        </span>
                      </td>

                      <td>
                        <span
                          className={`sa-admins-status ${
                            admin.status === "ACTIVE"
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          {admin.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={`sa-admins-action ${
                            admin.status === "ACTIVE"
                              ? "deactivate"
                              : "activate"
                          }`}
                          onClick={() => toggleStatus(admin)}
                        >
                          {admin.status === "ACTIVE"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* ADD ADMINISTRATOR MODAL */}
      {showModal && (
        <div
          className="sa-admins-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="sa-admins-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sa-admins-modal-header">
              <div>
                <h2>Add Administrator</h2>
                <p>Create a company administrator account.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createAdministrator}>
              <label>Company</label>
              <select
                name="companyId"
                value={form.companyId}
                onChange={handleInputChange}
                required
              >
                <option value="">Select company</option>

                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>

              <div className="sa-admins-form-row">
                <div>
                  <label>First Name</label>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleInputChange}
                    placeholder="First name"
                    required
                  />
                </div>

                <div>
                  <label>Last Name</label>
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleInputChange}
                    placeholder="Last name"
                    required
                  />
                </div>
              </div>

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleInputChange}
                placeholder="admin@example.com"
                required
              />

              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleInputChange}
                placeholder="Enter password"
                minLength={6}
                required
              />

              <div className="sa-admins-modal-actions">
                <button
                  type="button"
                  className="sa-admins-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="sa-admins-primary-btn"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Administrator"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SuperAdminAdministrators;
