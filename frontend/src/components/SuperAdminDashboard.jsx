
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Users,
  Settings,
  ShieldCheck,
  LogOut,
  ArrowRight,
  ClipboardList,
} from "lucide-react";

function SuperAdminDashboard() {
  const navigate = useNavigate();

  const fullName =
    localStorage.getItem("worksphereFullName") || "Super Admin";

  const email =
    localStorage.getItem("worksphereEmail") ||
    "superadmin@worksphere.com";

  const handleLogout = () => {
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

  const managementCards = [
    {
      title: "Company Management",
      description: "View and manage approved WorkSphere companies.",
      icon: <Building2 />,
      path: "/super-admin/companies",
    },
    {
      title: "Company Registration Requests",
      description: "Review, approve or reject new company applications.",
      icon: <ClipboardList />,
      path: "/super-admin/registration-requests",
    },
    {
      title: "Administrator Management",
      description: "Manage company administrators.",
      icon: <Users />,
      path: "/super-admin/administrators",
    },
    {
      title: "Platform Settings",
      description: "Manage WorkSphere platform settings.",
      icon: <Settings />,
      path: "/super-admin/settings",
    },
  ];

  return (
    <div className="super-admin-page">

      <header className="super-admin-header">
        <div className="super-admin-brand">
          <div className="super-admin-logo">W</div>
          <h2>WorkSphere</h2>
        </div>

        <div className="super-admin-header-right">
          <span className="super-admin-badge">
            <ShieldCheck size={16} />
            Super Admin
          </span>

          <button
            className="super-admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="super-admin-content">

        <div className="super-admin-welcome">
          <span className="super-admin-eyebrow">
            PLATFORM ADMINISTRATION
          </span>

          <h1>Welcome, Super Admin</h1>

          <p>
            Manage companies, registration approvals and
            WorkSphere platform administration.
          </p>
        </div>

        <div className="super-admin-cards">

          {managementCards.map((card) => (
            <div
              className="super-admin-card"
              key={card.title}
            >
              <div className="super-admin-card-icon">
                {card.icon}
              </div>

              <h3>{card.title}</h3>

              <p>{card.description}</p>

              <button
                className="super-admin-card-link"
                onClick={() => navigate(card.path)}
              >
                Open <ArrowRight size={16} />
              </button>
            </div>
          ))}

        </div>

        <section className="super-admin-account">
          <h3>Account Information</h3>

          <div className="super-admin-account-details">

            <div>
              <span>Name</span>
              <strong>{fullName}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{email}</strong>
            </div>

            <div>
              <span>Platform Role</span>
              <strong className="super-admin-role">
                SUPER_ADMIN
              </strong>
            </div>

          </div>
        </section>

      </main>
    </div>
  );
}

export default SuperAdminDashboard;
