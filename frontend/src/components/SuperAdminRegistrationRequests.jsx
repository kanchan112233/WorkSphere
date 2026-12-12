
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  RefreshCw,
} from "lucide-react";

const API =
  "http://localhost:8080/api/v1/super-admin/companies/requests";

export default function SuperAdminRegistrationRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const token = localStorage.getItem("worksphereToken");

  const loadRequests = async () => {
    try {
      setError("");

      const response = await fetch(API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load requests");
      }

      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // APPROVE OR REJECT COMPANY
  const handleAction = async (id, approve) => {
    let reason = "";

    if (!approve) {
      reason = window.prompt("Enter rejection reason:");

      if (reason === null) return;

      if (!reason.trim()) {
        setError("Please enter a rejection reason.");
        return;
      }
    }

    const confirmed = window.confirm(
      approve
        ? "Are you sure you want to approve this company?"
        : "Are you sure you want to reject this company?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const url = approve
        ? `${API}/${id}/approve`
        : `${API}/${id}/reject?reason=${encodeURIComponent(reason.trim())}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to process request");
      }

      await loadRequests();

      setSuccess(
        approve
          ? "Company registration approved successfully."
          : "Company registration rejected successfully."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // REQUEST COUNTS
  const pendingCount = requests.filter(
    (r) => r.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (r) => r.status === "APPROVED"
  ).length;

  const rejectedCount = requests.filter(
    (r) => r.status === "REJECTED"
  ).length;

  // STATUS CLASS
  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "ws-status-approved";
      case "REJECTED":
        return "ws-status-rejected";
      default:
        return "ws-status-pending";
    }
  };

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "Not available"
      : parsedDate.toLocaleString("en-IN");
  };

  return (
    <div className="ws-requests-page">
      <div className="container-fluid px-lg-5">

        {/* NAVIGATION */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

          <Link
            to="/super-admin/dashboard"
            className="btn btn-outline-secondary"
          >
            <ArrowLeft size={16} className="me-2" />
            Back to Dashboard
          </Link>

          <Link
            to="/"
            className="btn btn-outline-primary"
          >
            <Home size={16} className="me-2" />
            Home
          </Link>

        </div>

        {/* PAGE HEADER */}
        <div className="ws-requests-header">
          <div>
            <span className="ws-admin-eyebrow">
              WORKSPHERE ADMINISTRATION
            </span>

            <h1>Company Registration Requests</h1>

            <p>
              Review applications and manage new company registrations
              submitted to WorkSphere.
            </p>
          </div>

          <button
            className="btn ws-refresh-btn"
            onClick={loadRequests}
            disabled={loading || pageLoading}
          >
            <RefreshCw size={15} className="me-2" />
            Refresh Requests
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="row g-3 mb-4">

          <div className="col-md-4">
            <div className="ws-summary-card">
              <div className="ws-summary-icon pending-icon">◷</div>
              <div>
                <p>Pending Requests</p>
                <h3>{pendingCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="ws-summary-card">
              <div className="ws-summary-icon approved-icon">✓</div>
              <div>
                <p>Approved Companies</p>
                <h3>{approvedCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="ws-summary-card">
              <div className="ws-summary-icon rejected-icon">×</div>
              <div>
                <p>Rejected Requests</p>
                <h3>{rejectedCount}</h3>
              </div>
            </div>
          </div>

        </div>

        {/* REQUEST LIST HEADER */}
        <div className="ws-request-list-header">
          <div>
            <h4>Registration Applications</h4>
            <p>All company registration requests</p>
          </div>

          <span className="ws-total-count">
            {requests.length} Total Requests
          </span>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="alert">
            {success}
          </div>
        )}

        {/* LOADING */}
        {pageLoading && (
          <div className="ws-empty-state">
            <div className="spinner-border text-primary mb-3" />
            <p>Loading registration requests...</p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!pageLoading && requests.length === 0 && !error && (
          <div className="ws-empty-state">
            <div className="ws-empty-icon">▤</div>
            <h5>No registration requests</h5>
            <p>
              New company registration applications will appear here.
            </p>
          </div>
        )}

        {/* COMPANY REQUEST CARDS */}
        {!pageLoading && requests.length > 0 && (
          <div className="row g-4">

            {requests.map((request) => (
              <div className="col-12 col-xl-6" key={request.id}>
                <div className="ws-request-card">

                  {/* CARD HEADER */}
                  <div className="ws-request-card-header">
                    <div className="d-flex align-items-center gap-3">
                      <div className="ws-company-avatar">
                        {request.companyName?.charAt(0)?.toUpperCase() || "C"}
                      </div>

                      <div>
                        <h5>{request.companyName}</h5>
                        <span className="ws-company-slug">
                          {request.slug}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`ws-status-badge ${getStatusClass(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="ws-request-divider" />

                  {/* COMPANY INFORMATION */}
                  <div className="ws-request-details">

                    <div className="ws-detail-item">
                      <span>Company Name</span>
                      <strong>{request.companyName}</strong>
                    </div>

                    <div className="ws-detail-item">
                      <span>Company URL</span>
                      <strong>{request.slug}</strong>
                    </div>

                    <div className="ws-detail-item">
                      <span>Owner / Administrator</span>
                      <strong>{request.ownerName}</strong>
                    </div>

                    <div className="ws-detail-item">
                      <span>Email Address</span>
                      <strong className="ws-email-text">
                        {request.email}
                      </strong>
                    </div>

                    <div className="ws-detail-item ws-submitted-detail">
                      <span>Submitted On</span>
                      <strong>{formatDate(request.createdAt)}</strong>
                    </div>

                  </div>

                  {/* REJECTION REASON */}
                  {request.rejectionReason && (
                    <div className="ws-rejection-reason">
                      <strong>Rejection Reason</strong>
                      <p>{request.rejectionReason}</p>
                    </div>
                  )}

                  {/* ACTION BUTTONS */}
                  {request.status === "PENDING" ? (
                    <div className="ws-request-actions">

                      <button
                        className="btn ws-approve-btn"
                        disabled={loading}
                        onClick={() => handleAction(request.id, true)}
                      >
                        ✓ Approve Company
                      </button>

                      <button
                        className="btn ws-reject-btn"
                        disabled={loading}
                        onClick={() => handleAction(request.id, false)}
                      >
                        ✕ Reject
                      </button>

                    </div>
                  ) : (
                    <div className="ws-processed-message">
                      {request.status === "APPROVED"
                        ? "This company registration has been approved."
                        : "This company registration has been rejected."}
                    </div>
                  )}

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}
