
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

import {
  Building2,
  ArrowRight,
  RefreshCw,
  LogOut,
} from "lucide-react";

export default function WorkspaceSelection() {
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectingId, setSelectingId] = useState(null);

  // Load workspaces from backend
  const loadWorkspaces = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await apiRequest("/companies/my-workspaces");

      // Remove duplicate workspaces
      const uniqueWorkspaces = Array.from(
        new Map(
          (Array.isArray(data) ? data : []).map((workspace) => [
            workspace.companyId,
            workspace,
          ])
        ).values()
      );

      setWorkspaces(uniqueWorkspaces);
    } catch (err) {
      setError(err.message || "Unable to load workspaces.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadWorkspaces();

    // Refresh whenever user returns to this browser tab
    const handleFocus = () => {
      loadWorkspaces(true);
    };

    window.addEventListener("focus", handleFocus);

    // Automatically check for new workspaces every 15 seconds
    const interval = setInterval(() => {
      loadWorkspaces(true);
    }, 15000);

    return () => {
      window.removeEventListener("focus", handleFocus);
      clearInterval(interval);
    };
  }, [loadWorkspaces]);

  // Manually select workspace
  function selectWorkspace(workspace) {
    if (!workspace?.companyId) return;

    setSelectingId(workspace.companyId);

    localStorage.setItem(
      "worksphereCompanyId",
      String(workspace.companyId)
    );

    localStorage.setItem(
      "worksphereCompanyName",
      workspace.companyName || ""
    );

    localStorage.setItem(
      "worksphereRole",
      workspace.role || ""
    );

    navigate("/dashboard", { replace: true });
  }

  // Logout
  function logout() {
    localStorage.removeItem("worksphereToken");
    localStorage.removeItem("worksphereCompanyId");
    localStorage.removeItem("worksphereCompanyName");
    localStorage.removeItem("worksphereEmail");
    localStorage.removeItem("worksphereUserId");
    localStorage.removeItem("worksphereFullName");
    localStorage.removeItem("worksphereRole");

    navigate("/login", { replace: true });
  }

  return (
    <div className="workspace-page">

      {/* HEADER */}
      <header className="workspace-header">
        <div className="workspace-brand">
          <div className="workspace-brand-icon">
            <Building2 size={22} />
          </div>

          <span>WorkSphere</span>
        </div>

        <div className="workspace-header-actions">
          <button
            className="workspace-refresh"
            onClick={() => loadWorkspaces(true)}
            disabled={refreshing}
            title="Refresh workspaces"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "workspace-spinning" : ""}
            />
            Refresh
          </button>

          <button className="workspace-logout" onClick={logout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="workspace-content">

        <div className="workspace-heading">
          <span className="workspace-eyebrow">
            YOUR ORGANIZATION
          </span>

          <h1>Select a workspace</h1>

          <p>
            Choose the workspace you want to work in.
            You can switch workspaces later.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="workspace-message">
            Loading your workspaces...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="workspace-error">
            <p>{error}</p>

            <button onClick={() => loadWorkspaces(true)}>
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && workspaces.length === 0 && (
          <div className="workspace-empty">
            <Building2 size={35} />

            <h3>No active workspaces found</h3>

            <p>
              Your account is not currently a member of
              any active workspace.
            </p>

            <button
              className="workspace-empty-refresh"
              onClick={() => loadWorkspaces(true)}
            >
              <RefreshCw size={16} />
              Check again
            </button>
          </div>
        )}

        {/* WORKSPACE LIST */}
        {!loading && !error && workspaces.length > 0 && (
          <>
            <div className="workspace-results-heading">
              <span>
              {/* ({workspaces.length}) */}
              </span>

              <span className="workspace-live-status">
                <span></span>
              </span>
            </div>

            <div className="workspace-grid">
              {workspaces.map((workspace) => (
                <button
                  key={workspace.companyId}
                  className="workspace-card"
                  onClick={() => selectWorkspace(workspace)}
                  disabled={selectingId !== null}
                >
                  <div className="workspace-card-top">
                    <div className="workspace-card-icon">
                      <Building2 size={25} />
                    </div>

                    <span className="workspace-role">
                      {workspace.role?.replaceAll("_", " ")}
                    </span>
                  </div>

                  <h3>{workspace.companyName}</h3>

                  <p>{workspace.companySlug}</p>

                  <div className="workspace-card-footer">
                    <span>
                      {selectingId === workspace.companyId
                        ? "Opening..."
                        : "Open workspace"}
                    </span>

                    <ArrowRight size={19} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="workspace-footer">
        WorkSphere · Your work, organized.
      </footer>
    </div>
  );
}
