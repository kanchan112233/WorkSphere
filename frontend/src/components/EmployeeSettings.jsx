
import { useState } from "react";
import { UserRound, ShieldCheck } from "lucide-react";

export default function EmployeeSettings() {
  const [fullName] = useState(
    localStorage.getItem("worksphereFullName") || "User"
  );

  const [email] = useState(
    localStorage.getItem("worksphereEmail") || ""
  );

  const [company] = useState(
    localStorage.getItem("worksphereCompanyName") || "My Workspace"
  );

  const [role] = useState(
    localStorage.getItem("worksphereRole") || "EMPLOYEE"
  );

  return (
    <div className="employee-page">
      <div className="employee-page-heading">
        <div>
          <p className="employee-eyebrow">ACCOUNT</p>
          <h1>My Settings</h1>
          <p>View your personal workspace information.</p>
        </div>
      </div>

      <section className="employee-panel employee-settings-card">
        <div className="employee-settings-heading">
          <div className="employee-colleague-avatar">
            <UserRound size={25} />
          </div>
          <div>
            <h2>{fullName}</h2>
            <p>Employee profile</p>
          </div>
        </div>

        <div className="employee-setting-row">
          <span>Full name</span>
          <strong>{fullName}</strong>
        </div>

        <div className="employee-setting-row">
          <span>Email address</span>
          <strong>{email}</strong>
        </div>

        <div className="employee-setting-row">
          <span>Company</span>
          <strong>{company}</strong>
        </div>

        <div className="employee-setting-row">
          <span>Workspace role</span>
          <strong>{role.replaceAll("_", " ")}</strong>
        </div>

        <div className="employee-security-note">
          <ShieldCheck size={19} />
          <p>
            Your account permissions are managed by your company administrator.
          </p>
        </div>
      </section>
    </div>
  );
}
