
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Settings,
  Save,
  Wrench,
} from "lucide-react";

const DEFAULT_SETTINGS = {
  platformName: "WorkSphere",
  supportEmail: "support@worksphere.com",
  maintenanceMode: false,
  allowRegistrations: true,
};

function SuperAdminSettings() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(() => {
    try {
      const savedSettings = localStorage.getItem(
        "workspherePlatformSettings"
      );

      return savedSettings
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) }
        : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
  };

  const saveSettings = (e) => {
    e.preventDefault();

    try {
      localStorage.setItem(
        "workspherePlatformSettings",
        JSON.stringify(settings)
      );

      setSaved(true);
    } catch {
      setSaved(false);
      alert("Unable to save settings in this browser.");
    }
  };

  return (
    <div className="sa-settings-page">
      <header className="sa-settings-topbar">
        <div className="sa-settings-brand">
          <div className="sa-settings-logo">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h2>WorkSphere</h2>
            <span>SUPER ADMINISTRATION</span>
          </div>
        </div>

        <span className="sa-settings-user">Super Admin</span>
      </header>

      <nav className="sa-settings-nav">
        <button onClick={() => navigate("/super-admin/dashboard")}>
          <LayoutDashboard size={17} />
          Dashboard
        </button>

        <span>/</span>

        <button className="active">
          <Settings size={17} />
          Platform Settings
        </button>
      </nav>

      <main className="sa-settings-content">
        <div className="sa-settings-heading">
          <div>
            <span>PLATFORM MANAGEMENT</span>
            <h1>Platform Settings</h1>
            <p>Manage general WorkSphere platform preferences.</p>
          </div>
        </div>

        {saved && (
          <div className="sa-settings-success">
            Settings saved successfully in this browser.
          </div>
        )}

        <form onSubmit={saveSettings}>
          <section className="sa-settings-card">
            <div className="sa-settings-card-heading">
              <div className="sa-settings-icon purple">
                <Settings size={20} />
              </div>

              <div>
                <h2>General Information</h2>
                <p>Basic information about your platform.</p>
              </div>
            </div>

            <div className="sa-settings-fields">
              <div>
                <label>Platform Name</label>
                <input
                  name="platformName"
                  value={settings.platformName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Support Email</label>
                <input
                  type="email"
                  name="supportEmail"
                  value={settings.supportEmail}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          <section className="sa-settings-card">
            <div className="sa-settings-card-heading">
              <div className="sa-settings-icon orange">
                <Wrench size={20} />
              </div>

              <div>
                <h2>Platform Controls</h2>
                <p>Control access and platform availability.</p>
              </div>
            </div>

            <div className="sa-settings-option">
              <div>
                <strong>Maintenance Mode</strong>
                <p>
                  Indicate that the platform is under maintenance.
                </p>
              </div>

              <label className="sa-settings-switch">
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={settings.maintenanceMode}
                  onChange={handleChange}
                />
                <span></span>
              </label>
            </div>

            <div className="sa-settings-option">
              <div>
                <strong>Company Registration</strong>
                <p>
                  Allow new companies to register on WorkSphere.
                </p>
              </div>

              <label className="sa-settings-switch">
                <input
                  type="checkbox"
                  name="allowRegistrations"
                  checked={settings.allowRegistrations}
                  onChange={handleChange}
                />
                <span></span>
              </label>
            </div>
          </section>

          <div className="sa-settings-footer">
            <button type="submit" className="sa-settings-save">
              <Save size={17} />
              Save Settings
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default SuperAdminSettings;
