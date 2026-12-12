
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Plus,
  Search,
  Pencil,
  Power,
  RefreshCw,
  X,
  Users,
  CalendarDays,
} from "lucide-react";

const API_URL = "http://localhost:8080/api/v1/super-admin/companies";

const emptyForm = {
  name: "",
  slug: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

function SuperAdminCompanies() {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("worksphereToken");

  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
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

  const loadCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request(API_URL);
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingCompany(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (company) => {
    setEditingCompany(company);
    setForm({
      ...emptyForm,
      name: company.name,
      slug: company.slug,
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCompany(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingCompany) {
        await request(`${API_URL}/${editingCompany.id}`, {
          method: "PUT",
          body: JSON.stringify({
            name: form.name,
            slug: form.slug,
          }),
        });

        setSuccess("Company updated successfully.");
      } else {
        await request(API_URL, {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            slug: form.slug,
            admin: {
              firstName: form.firstName,
              lastName: form.lastName,
              email: form.email,
              password: form.password,
            },
          }),
        });

        setSuccess("Company created successfully.");
      }

      closeForm();
      await loadCompanies();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (company) => {
    const newStatus =
      company.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "SUSPENDED" ? "suspend" : "activate"
      } ${company.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await request(`${API_URL}/${company.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      setSuccess(`${company.name} is now ${newStatus}.`);
      await loadCompanies();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredCompanies = companies.filter((company) => {
    const query = search.toLowerCase();

    return (
      company.name?.toLowerCase().includes(query) ||
      company.slug?.toLowerCase().includes(query) ||
      company.status?.toLowerCase().includes(query)
    );
  });

  const activeCount = companies.filter(
    (company) => company.status === "ACTIVE"
  ).length;

  const suspendedCount = companies.filter(
    (company) => company.status === "SUSPENDED"
  ).length;

  return (
    <div className="sa-companies-page">
      <header className="sa-companies-header">
        <div className="sa-companies-brand">
          <div className="sa-companies-logo">
            <Building2 size={22} />
          </div>

          <div>
            <h2>WorkSphere</h2>
            <span>SUPER ADMINISTRATION</span>
          </div>
        </div>

        <button
          className="sa-back-button"
          onClick={() => navigate("/super-admin/dashboard")}
        >
          <ArrowLeft size={17} />
          Dashboard
        </button>
      </header>

      <main className="sa-companies-content">
        <div className="sa-companies-title-row">
          <div>
            <p className="sa-eyebrow">PLATFORM MANAGEMENT</p>
            <h1>Company Management</h1>
            <p className="sa-subtitle">
              Create and manage all organizations registered on WorkSphere.
            </p>
          </div>

          <button
            className="sa-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Create Company
          </button>
        </div>

        {error && <div className="sa-alert sa-alert-error">{error}</div>}
        {success && (
          <div className="sa-alert sa-alert-success">{success}</div>
        )}

        <section className="sa-company-stats">
          <div className="sa-stat-card">
            <div className="sa-stat-icon">
              <Building2 size={21} />
            </div>
            <div>
              <span>Total Companies</span>
              <h2>{companies.length}</h2>
            </div>
          </div>

          <div className="sa-stat-card">
            <div className="sa-stat-icon active-icon">
              <Power size={21} />
            </div>
            <div>
              <span>Active Companies</span>
              <h2>{activeCount}</h2>
            </div>
          </div>

          <div className="sa-stat-card">
            <div className="sa-stat-icon suspended-icon">
              <Power size={21} />
            </div>
            <div>
              <span>Suspended Companies</span>
              <h2>{suspendedCount}</h2>
            </div>
          </div>
        </section>

        <section className="sa-company-table-card">
          <div className="sa-table-heading">
            <div>
              <h3>All Companies</h3>
              <p>Manage your WorkSphere organizations</p>
            </div>

            <button
              className="sa-refresh-button"
              onClick={loadCompanies}
              title="Refresh companies"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="sa-company-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="sa-empty-state">
              <RefreshCw className="sa-spin" size={25} />
              <p>Loading companies...</p>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="sa-empty-state">
              <Building2 size={35} />
              <h3>No companies found</h3>
              <p>Create a company or try another search.</p>
            </div>
          ) : (
            <div className="sa-table-wrapper">
              <table className="sa-company-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Members</th>
                    <th>Created</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCompanies.map((company) => (
                    <tr key={company.id}>
                      <td>
                        <div className="sa-company-name">
                          <div className="sa-company-avatar">
                            {company.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{company.name}</strong>
                            <span>{company.slug}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="sa-member-count">
                          <Users size={15} />
                          {company.totalMembers ?? 0}
                        </span>
                      </td>

                      <td>
                        <span className="sa-date">
                          <CalendarDays size={15} />
                          {company.createdAt
                            ? new Date(company.createdAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`sa-status ${
                            company.status === "ACTIVE"
                              ? "status-active"
                              : "status-suspended"
                          }`}
                        >
                          {company.status}
                        </span>
                      </td>

                      <td>
                        <div className="sa-row-actions">
                          <button
                            className="sa-action-button edit-action"
                            title="Edit company"
                            onClick={() => openEditForm(company)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className={`sa-action-button ${
                              company.status === "ACTIVE"
                                ? "suspend-action"
                                : "activate-action"
                            }`}
                            title={
                              company.status === "ACTIVE"
                                ? "Suspend company"
                                : "Activate company"
                            }
                            onClick={() => toggleStatus(company)}
                          >
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="sa-modal-overlay" onClick={closeForm}>
          <div
            className="sa-company-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sa-modal-header">
              <div>
                <h2>
                  {editingCompany ? "Edit Company" : "Create Company"}
                </h2>
                <p>
                  {editingCompany
                    ? "Update organization details."
                    : "Add a new organization and its first administrator."}
                </p>
              </div>

              <button className="sa-close-button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="sa-form-section">
                <h4>Company Information</h4>

                <label>Company Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Example Technologies"
                  maxLength={150}
                  required
                />

                <label>Company Slug</label>
                <input
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="example-technologies"
                  maxLength={100}
                  required
                />
              </div>

              {!editingCompany && (
                <div className="sa-form-section">
                  <h4>First Company Administrator</h4>

                  <div className="sa-form-two-columns">
                    <div>
                      <label>First Name</label>
                      <input
                        name="firstName"
                        value={form.firstName}
                        onChange={handleChange}
                        placeholder="First name"
                        required
                      />
                    </div>

                    <div>
                      <label>Last Name</label>
                      <input
                        name="lastName"
                        value={form.lastName}
                        onChange={handleChange}
                        placeholder="Last name"
                        required
                      />
                    </div>
                  </div>

                  <label>Administrator Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="admin@company.com"
                    required
                  />

                  <label>Temporary Password</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    minLength={8}
                    required
                  />
                </div>
              )}

              {error && (
                <div className="sa-alert sa-alert-error">{error}</div>
              )}

              <div className="sa-modal-actions">
                <button
                  type="button"
                  className="sa-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="sa-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCompany
                    ? "Save Changes"
                    : "Create Company"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SuperAdminCompanies;
