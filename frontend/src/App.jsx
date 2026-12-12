
import { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";
import SuperAdminCompanies from "./components/SuperAdminCompanies";
import SuperAdminAdministrators from "./components/SuperAdminAdministrators";
import SuperAdminSettings from "./components/SuperAdminSettings";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./components/Home";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  UserRound,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronDown,
  BriefcaseBusiness,
} from "lucide-react";

// Existing components
import Login from "./components/Login";
import WorkspaceSelection from "./components/WorkspaceSelection";
import Overview from "./components/Overview";
import Projects from "./components/Projects";
import ProjectDetails from "./components/ProjectDetails";
import Tasks from "./components/Tasks";
import TaskDetails from "./components/TaskDetails";
import Employees from "./components/Employees";
import Team from "./components/Team";
import SettingsPage from "./components/SettingsPage";
import CompanyRegister from "./components/CompanyRegister";
import AboutWorkSphere from "./components/AboutWorkSphere";
import SuperAdminRegistrationRequests from "./components/SuperAdminRegistrationRequests";

// Employee components
import EmployeeOverview from "./components/EmployeeOverview";
import EmployeeProjects from "./components/EmployeeProjects";
import EmployeeTasks from "./components/EmployeeTasks";
import Colleagues from "./components/Colleagues";
import EmployeeTeam from "./components/EmployeeTeam";
import EmployeeSettings from "./components/EmployeeSettings";

// Super Admin component
import SuperAdminDashboard from "./components/SuperAdminDashboard";

// Authentication protection
function AuthenticatedRoute({ children }) { 
  const token = localStorage.getItem("worksphereToken");

  return token ? children : <Navigate to="/login" replace />;
}

// Super Admin protection
function SuperAdminRoute({ children }) {
  const token = localStorage.getItem("worksphereToken");

  const platformRole = (
    localStorage.getItem("workspherePlatformRole") || "NONE"
  )
    .trim()
    .toUpperCase();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (platformRole !== "SUPER_ADMIN") {
    return <Navigate to="/select-workspace" replace />;
  }

  return children;
}

// Workspace selection protection
function WorkspaceSelectionRoute() {
  const platformRole = (
    localStorage.getItem("workspherePlatformRole") || "NONE"
  )
    .trim()
    .toUpperCase();

  if (platformRole === "SUPER_ADMIN") {
    return <Navigate to="/super-admin/dashboard" replace />;
  }

  return <WorkspaceSelection />;
}

// Company workspace protection
function WorkspaceProtectedRoute({ children }) {
  const token = localStorage.getItem("worksphereToken");
  const companyId = localStorage.getItem("worksphereCompanyId");

  const platformRole = (
    localStorage.getItem("workspherePlatformRole") || "NONE"
  )
    .trim()
    .toUpperCase();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (platformRole === "SUPER_ADMIN") {
    return <Navigate to="/super-admin/dashboard" replace />;
  }

  if (!companyId) {
    return <Navigate to="/select-workspace" replace />;
  }

  return children;
}

// Main company dashboard layout
function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const email = localStorage.getItem("worksphereEmail") || "User";

  const fullName =
    localStorage.getItem("worksphereFullName") || email;

  const companyName =
    localStorage.getItem("worksphereCompanyName") || "My Workspace";

  const userRole = (
    localStorage.getItem("worksphereRole") || ""
  )
    .trim()
    .toUpperCase();

  const isEmployee = userRole === "EMPLOYEE";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const adminLinks = [
    { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { path: "/projects", label: "Projects", icon: FolderKanban },
    { path: "/tasks", label: "Tasks", icon: CheckSquare },
    { path: "/employees", label: "Employees", icon: Users },
    { path: "/team", label: "Team Management", icon: UserRound },
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  const employeeLinks = [
    { path: "/dashboard", label: "My Overview", icon: LayoutDashboard },
    { path: "/projects", label: "My Projects", icon: FolderKanban },
    { path: "/tasks", label: "My Tasks", icon: CheckSquare },
    { path: "/employees", label: "Colleagues", icon: Users },
    { path: "/team", label: "My Team", icon: UserRound },
    { path: "/settings", label: "My Settings", icon: Settings },
  ];

  const links = isEmployee ? employeeLinks : adminLinks;

  const logout = () => {
    [
      "worksphereToken",
      "worksphereEmail",
      "worksphereUserId",
      "worksphereFullName",
      "workspherePlatformRole",
      "worksphereCompanyId",
      "worksphereCompanyName",
      "worksphereRole",
    ].forEach((key) => localStorage.removeItem(key));

    navigate("/login", { replace: true });
  };

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BriefcaseBusiness size={23} />
          </div>

          <span>WorkSphere</span>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <button
          className="workspace-switch"
          onClick={() => navigate("/select-workspace")}
          type="button"
        >
          <div className="workspace-avatar">W</div>

          <div className="workspace-info">
            <strong>{companyName}</strong>
            <span>Company workspace</span>
          </div>

          <ChevronDown size={17} />
        </button>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="sidebar-nav">
          {links.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/dashboard"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
        

          <button
            className="logout-button"
            onClick={logout}
            type="button"
          >
            <LogOut size={19} />
            <span>Log out</span>
          </button>

          <div className="profile-mini">
            <div className="profile-avatar">{initials || "U"}</div>

            <div>
              <strong>{fullName}</strong>
              <span>{email}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            type="button"
          >
            <Menu size={22} />
          </button>

          <div >
          
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              title="Notifications are not connected yet"
              disabled
              type="button"
            >
              <Bell size={20} />
            </button>

            <div className="topbar-user">{initials || "U"}</div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

// Company role-based page routing
function RoleRoute({ employee, admin }) {
  const role = (
    localStorage.getItem("worksphereRole") || ""
  )
    .trim()
    .toUpperCase();

  if (role === "EMPLOYEE") return employee;

  if (role === "COMPANY_ADMIN" || role === "MANAGER") {
    return admin;
  }

  return <Navigate to="/select-workspace" replace />;
}

// Home redirect
function HomeRedirect() {
  const token = localStorage.getItem("worksphereToken");
  const companyId = localStorage.getItem("worksphereCompanyId");

  const platformRole = (
    localStorage.getItem("workspherePlatformRole") || "NONE"
  )
    .trim()
    .toUpperCase();

  // Public landing page for visitors
  if (!token) {
    return <Home />;
  }

  // Super Admin dashboard
  if (platformRole === "SUPER_ADMIN") {
    return <Navigate to="/super-admin/dashboard" replace />;
  }

  // Logged-in user without selected workspace
  if (!companyId) {
    return <Navigate to="/select-workspace" replace />;
  }

  // Logged-in company user
  return <Navigate to="/dashboard" replace />;
}

// Application routes
export default function App() {
  return (
    <Routes>
      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Home redirect */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Super Admin dashboard */}
      <Route
        path="/super-admin/dashboard"
        element={
          <SuperAdminRoute>
            <SuperAdminDashboard />
          </SuperAdminRoute>
        }
      />

      {/* Workspace selection */}
      <Route
        path="/select-workspace"
        element={
          <AuthenticatedRoute>
            <WorkspaceSelectionRoute />
          </AuthenticatedRoute>
        }
      />

      {/* Company workspace layout */}
      <Route
        element={
          <WorkspaceProtectedRoute>
            <DashboardLayout />
          </WorkspaceProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <RoleRoute
              employee={<EmployeeOverview />}
              admin={<Overview />}
            />
          }
        />

        <Route
          path="/projects"
          element={
            <RoleRoute
              employee={<EmployeeProjects />}
              admin={<Projects />}
            />
          }
        />

        <Route
          path="/projects/:projectId"
          element={
            <RoleRoute
              employee={<EmployeeProjects />}
              admin={<ProjectDetails />}
            />
          }
        />

        <Route
          path="/tasks"
          element={
            <RoleRoute
              employee={<EmployeeTasks />}
              admin={<Tasks />}
            />
          }
        />

        <Route
          path="/projects/:projectId/tasks/:taskId"
          element={
            <RoleRoute
              employee={<EmployeeTasks />}
              admin={<TaskDetails />}
            />
          }
        />

        <Route
          path="/employees"
          element={
            <RoleRoute
              employee={<Colleagues />}
              admin={<Employees />}
            />
          }
        />

        <Route
          path="/team"
          element={
            <RoleRoute
              employee={<EmployeeTeam />}
              admin={<Team />}
            />
          }
        />

        <Route
          path="/settings"
          element={
            <RoleRoute
              employee={<EmployeeSettings />}
              admin={<SettingsPage />}
            />
          }
        />
      </Route>

<Route
  path="/super-admin/companies"
  element={
    <SuperAdminRoute>
      <SuperAdminCompanies />
    </SuperAdminRoute>
  }
/>

<Route
  path="/super-admin/administrators"
  element={
    <SuperAdminRoute>
      <SuperAdminAdministrators />
    </SuperAdminRoute>
  }
/>

  <Route
  path="/super-admin/settings"
  element={
    <SuperAdminRoute>
      <SuperAdminSettings />
    </SuperAdminRoute>
  }
/>

      {/* Unknown routes */}
      <Route path="*" element={<HomeRedirect />} />
      <Route path="/register-company" element={<CompanyRegister />} />

<Route path="/about" element={<AboutWorkSphere />} />
<Route
  path="/super-admin/registration-requests"
  element={
    <SuperAdminRoute>
      <SuperAdminRegistrationRequests />
    </SuperAdminRoute>
  }
/>
    </Routes>
  );
}
