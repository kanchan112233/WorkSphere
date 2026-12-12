
import { useEffect, useState } from "react";
import {
  Users,
  RefreshCw,
  Mail,
  UserRound,
  Hash,
  BriefcaseBusiness,
  Plus,
  X,
  UserPlus,
} from "lucide-react";

import {
  employeeApi,
  teamApi,
} from "../services/api";

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  return data?.content || data?.data || data?.items || [];
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const currentRole = (
    localStorage.getItem("worksphereRole") || ""
  ).toUpperCase();

  const isCompanyAdmin = currentRole === "COMPANY_ADMIN";

  const pageTitle = isCompanyAdmin
    ? "Employees"
    : currentRole === "MANAGER"
      ? "Project Team Members"
      : "My Team";

  // Load the correct people list according to workspace role.
  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = isCompanyAdmin
        ? await employeeApi.getAll()
        : await teamApi.getMyTeam();

      setEmployees(getArray(response));
    } catch (err) {
      console.error("LOAD TEAM ERROR:", err);
      setError(err.message || "Unable to load team members.");
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();

    if (!isCompanyAdmin) {
      setError("Only Company Admins can add employees.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await employeeApi.register(form);

      setForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
      });

      setShowModal(false);
      setSuccess("Employee added successfully!");

      await loadEmployees();
    } catch (err) {
      console.error("ADD EMPLOYEE ERROR:", err);
      setError(err.message || "Unable to add employee.");
    } finally {
      setSaving(false);
    }
  };

  // Team API responses may contain a nested user object.
  const getPerson = (member) =>
    member?.user || member?.employee || member;

  const getEmployeeName = (member) => {
    const person = getPerson(member);

    const fullName = [
      person?.firstName,
      person?.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    return (
      fullName ||
      person?.fullName ||
      person?.name ||
      "Team Member"
    );
  };

  const getEmployeeId = (member) => {
    const person = getPerson(member);

    return (
      person?.userId ??
      person?.id ??
      person?.employeeId ??
      member?.userId ??
      member?.id ??
      "N/A"
    );
  };

  const getEmployeeRole = (member) => {
    const person = getPerson(member);

    return (
      person?.companyRole ||
      person?.membershipRole ||
      person?.role ||
      member?.companyRole ||
      member?.role ||
      "TEAM MEMBER"
    );
  };

  const getEmployeeStatus = (member) => {
    const person = getPerson(member);

    return (
      person?.status ||
      member?.status ||
      "ACTIVE"
    );
  };

  const getEmployeeEmail = (member) => {
    const person = getPerson(member);

    return (
      person?.email ||
      member?.email ||
      "No email available"
    );
  };

  const getEmployeeDepartment = (member) => {
    const person = getPerson(member);

    return person?.department || member?.department;
  };

  const getEmployeeDesignation = (member) => {
    const person = getPerson(member);

    return person?.designation || member?.designation;
  };

  return (
    <div className="page">

      <div className="page-heading">
        <div>
          <p className="eyebrow">PEOPLE DIRECTORY</p>

          <h1>{pageTitle}</h1>

          <p className="page-subtitle">
            {isCompanyAdmin
              ? "People who are part of your company workspace."
              : "People who work with you on shared projects."}
          </p>
        </div>

        <div className="employee-page-actions">
          <button
            className="secondary-button"
            onClick={loadEmployees}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "loading-icon" : ""}
            />
            Refresh
          </button>

          {isCompanyAdmin && (
            <button
              className="employee-add-button"
              onClick={() => {
                setError("");
                setSuccess("");
                setShowModal(true);
              }}
            >
              <Plus size={18} />
              Add Employee
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="employee-success-message">
          {success}
        </div>
      )}

      <div className="section-heading">
        <div>
          <h2>
            {isCompanyAdmin ? "All Employees" : "Team Members"}
          </h2>

          <p>
            {employees.length} people found
          </p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <RefreshCw size={23} className="loading-icon" />
          <p>Loading team members...</p>
        </div>
      ) : employees.length > 0 ? (
        <div className="people-grid">
          {employees.map((member, index) => {
            const name = getEmployeeName(member);
            const employeeId = getEmployeeId(member);
            const status = String(
              getEmployeeStatus(member)
            ).toLowerCase();

            return (
              <article
                className="person-card"
                key={
                  employeeId !== "N/A"
                    ? employeeId
                    : getEmployeeEmail(member) || index
                }
              >
                <div className="person-card-top">
                  <div className="person-avatar">
                    {name.charAt(0).toUpperCase()}
                  </div>

                  <span className={`person-status ${status}`}>
                    {getEmployeeStatus(member)}
                  </span>
                </div>

                <h3>{name}</h3>

                <div className="person-contact">
                  <Hash size={16} />
                  <span>
                    User ID: <strong>{employeeId}</strong>
                  </span>
                </div>

                <p className="person-role">
                  {String(getEmployeeRole(member))
                    .replaceAll("_", " ")}
                </p>

                <div className="person-contact">
                  <Mail size={16} />
                  <span>{getEmployeeEmail(member)}</span>
                </div>

                {getEmployeeDepartment(member) && (
                  <div className="person-contact">
                    <BriefcaseBusiness size={16} />
                    <span>{getEmployeeDepartment(member)}</span>
                  </div>
                )}

                {getEmployeeDesignation(member) && (
                  <div className="person-contact">
                    <UserRound size={16} />
                    <span>{getEmployeeDesignation(member)}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Users size={30} />
          <h3>No team members found</h3>
          <p>
            There are currently no team members available to display.
          </p>

          <button
            className="secondary-button"
            onClick={loadEmployees}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* ADD EMPLOYEE MODAL - COMPANY ADMIN ONLY */}
      {showModal && isCompanyAdmin && (
        <div
          className="employee-modal-overlay"
          onClick={() => !saving && setShowModal(false)}
        >
          <div
            className="employee-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="employee-modal-header">
              <div>
                <div className="employee-modal-icon">
                  <UserPlus size={21} />
                </div>

                <h2>Add New Employee</h2>

                <p>
                  Create an employee account for your company.
                </p>
              </div>

              <button
                type="button"
                className="employee-modal-close"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddEmployee}>
              <div className="employee-form-grid">
                <div className="employee-form-field">
                  <label>First Name</label>

                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleInputChange}
                    placeholder="Enter first name"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="employee-form-field">
                  <label>Last Name</label>

                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleInputChange}
                    placeholder="Enter last name"
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <div className="employee-form-field">
                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleInputChange}
                  placeholder="employee@company.com"
                  maxLength={254}
                  required
                />
              </div>

              <div className="employee-form-field">
                <label>Password</label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleInputChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <div className="employee-role-note">
                <Users size={17} />
                Employee role will be assigned automatically.
              </div>

              <div className="employee-modal-actions">
                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-submit-button"
                  disabled={saving}
                >
                  {saving ? "Adding..." : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
