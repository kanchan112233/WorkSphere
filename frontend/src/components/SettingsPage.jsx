
import { useState } from "react";
import { UserRound, Building2, ShieldCheck, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SettingsPage() {
  const navigate = useNavigate();
  const [name, setName] = useState(localStorage.getItem("worksphereFullName") || "");
  const email = localStorage.getItem("worksphereEmail") || "";
  const userId = localStorage.getItem("worksphereUserId") || "";
  const companyId = localStorage.getItem("worksphereCompanyId") || "";

  const signOut = () => {
    [
      "worksphereToken",
      "worksphereEmail",
      "worksphereUserId",
      "worksphereFullName",
      "worksphereCompanyId",
    ].forEach(key => localStorage.removeItem(key));

    navigate("/login");
  };

  const saveName = () => {
    localStorage.setItem("worksphereFullName", name);
    alert("Display name saved on this device.");
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PREFERENCES</p>
          <h1>Settings</h1>
          <p className="page-subtitle">View your account and workspace information.</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="content-card settings-card">
          <div className="settings-title"><div className="settings-icon purple"><UserRound /></div><div><h2>Profile information</h2><p>Your account details</p></div></div>
          <label>Display name<input value={name} onChange={e => setName(e.target.value)} /></label>
          <label>Email address<input value={email} readOnly /></label>
          <label>User ID<input value={userId} readOnly /></label>
          <button className="primary-button" onClick={saveName}>Save display name</button>
        </section>

        <section className="content-card settings-card">
          <div className="settings-title"><div className="settings-icon blue"><Building2 /></div><div><h2>Workspace</h2><p>Current workspace information</p></div></div>
          <label>Selected company ID<input value={companyId || "No workspace selected"} readOnly /></label>
          <p className="settings-note">Your workspace selection is used to scope company data and API requests.</p>
        </section>

        <section className="content-card settings-card">
          <div className="settings-title"><div className="settings-icon green"><ShieldCheck /></div><div><h2>Security</h2><p>Authentication status</p></div></div>
          <div className="security-status"><span className="status-dot" /> Signed in</div>
          <p className="settings-note">Your account uses token-based authentication.</p>
        </section>

        <section className="content-card settings-card danger-settings">
          <div className="settings-title"><div className="settings-icon orange"><LogOut /></div><div><h2>Sign out</h2><p>End your current session on this device.</p></div></div>
          <button className="danger-button" onClick={signOut}><LogOut size={17} /> Sign out</button>
        </section>
      </div>
    </div>
  );
}
