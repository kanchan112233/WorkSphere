
import { Link } from "react-router-dom";

export default function AboutWorkSphere() {
  return (
    <main style={{
      maxWidth: 1000,
      margin: "60px auto",
      padding: 24,
      color: "#243247"
    }}>

      <h1>Welcome to WorkSphere</h1>

      <h2>One Workspace. Every Team. Better Delivery.</h2>

      <p>
        WorkSphere is a project and task management platform
        designed to help companies organize projects, assign
        responsibilities and track team productivity.
      </p>

      <h2>Our Features</h2>

      <ul>
        <li>Project creation and management</li>
        <li>Task assignment and tracking</li>
        <li>Employee and team management</li>
        <li>Manager and administrator roles</li>
        <li>Task progress monitoring</li>
        <li>Secure multi-company workspaces</li>
      </ul>

      <h2>How It Works</h2>

      <ol>
        <li>Register your company.</li>
        <li>Wait for Super Admin approval.</li>
        <li>Receive your company administrator workspace.</li>
        <li>Add managers and employees.</li>
        <li>Create projects and assign tasks.</li>
      </ol>

      <h2>Our Goal</h2>

      <p>
        Our goal is to simplify teamwork and improve
        productivity through organized project management.
      </p>

      <p style={{ display: "flex", gap: 20 }}>
        <Link to="/register-company">Register Your Company</Link>
        <Link to="/login">Login</Link>
      </p>

    </main>
  );
}
