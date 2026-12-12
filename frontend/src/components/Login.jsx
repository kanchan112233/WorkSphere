
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  LayoutDashboard,
} from "lucide-react";

import { authApi } from "../services/api";
import Navbar from "./Navbar";
import Footer from "./Footer";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    try {
      setLoading(true);

      const response = await authApi.login({
        email: formData.email.trim(),
        password: formData.password,
      });

      console.log("LOGIN RESPONSE:", response);

      if (!response || !response.accessToken) {
        throw new Error("Access token is missing from login response.");
      }

      // Save authentication information
      localStorage.setItem(
        "worksphereToken",
        response.accessToken
      );

      localStorage.setItem(
        "worksphereEmail",
        response.email || formData.email.trim()
      );

      localStorage.setItem(
        "worksphereUserId",
        response.userId
      );

      localStorage.setItem(
        "worksphereFullName",
        response.fullName || ""
      );

      // Save platform-level role
      const platformRole = (
        response.platformRole || "NONE"
      ).trim().toUpperCase();

      localStorage.setItem(
        "workspherePlatformRole",
        platformRole
      );

      // Clear previously selected workspace
      localStorage.removeItem("worksphereCompanyId");
      localStorage.removeItem("worksphereCompanyName");
      localStorage.removeItem("worksphereRole");

      console.log("LOGIN SUCCESS");
      console.log("PLATFORM ROLE:", platformRole);

      // Navigate according to platform role
      if (platformRole === "SUPER_ADMIN") {
        navigate("/super-admin/dashboard", {
          replace: true,
        });
      } else {
        navigate("/select-workspace", {
          replace: true,
        });
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      setError(
        err.message || "Unable to log in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* SHARED NAVBAR */}
      <Navbar />

      <div className="login-page">
        {/* Left Branding Section */}
        <section className="login-brand-panel">
          <div className="login-brand-content">
            <div className="login-logo">
              <div className="login-logo-icon">
                <LayoutDashboard size={25} />
              </div>

              <span>
                Work<span>Sphere</span>
              </span>
            </div>

            <div className="login-hero">
              <div className="login-eyebrow">
                <span className="login-eyebrow-dot"></span>
                WORK SMARTER. ACHIEVE MORE.
              </div>

              <h1>
                Everything your team needs,
                <span> in one workspace.</span>
              </h1>

              <p>
                Plan projects, organize tasks, collaborate with your team,
                and keep every goal moving forward.
              </p>

              <div className="login-feature-list">
                <div className="login-feature">
                  <CheckCircle2 size={19} />
                  <span>Manage projects and tasks effortlessly</span>
                </div>

                <div className="login-feature">
                  <CheckCircle2 size={19} />
                  <span>Keep your entire team connected</span>
                </div>

                <div className="login-feature">
                  <CheckCircle2 size={19} />
                  <span>Track progress in one central place</span>
                </div>
              </div>
            </div>

            <div className="login-brand-footer">
              <ShieldCheck size={17} />
              <span>A smarter way to work together.</span>
            </div>
          </div>

          <div className="login-decoration login-decoration-one"></div>
          <div className="login-decoration login-decoration-two"></div>
        </section>

        {/* Right Login Section */}
        <section className="login-form-panel">
          <div className="login-form-wrapper">
            <div className="login-mobile-logo">
              <div className="login-logo-icon">
                <LayoutDashboard size={23} />
              </div>

              <span>
                Work<span>Sphere</span>
              </span>
            </div>

            <div className="login-heading">
              <div className="login-welcome-icon">
                <LockKeyhole size={23} />
              </div>

              <h2>Welcome back</h2>

              <p>
                Enter your login details to access your workspace.
              </p>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              {/* Email */}
              <div className="login-input-group">
                <label htmlFor="email" className="form-label">
                  Email address
                </label>

                <div className="login-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                    className="form-control"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-input-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>

                <div className="login-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                    className="form-control"
                  />

                  <button
                    type="button"
                    className="login-password-toggle btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="login-submit-button btn btn-primary"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in to WorkSphere"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="login-security-note">
              <ShieldCheck size={17} />

              <span>
                Your account is protected by secure authentication.
              </span>
            </div>

            <p className="login-copyright">
              © {new Date().getFullYear()} WorkSphere. All rights reserved.
            </p>
          </div>
        </section>
      </div>

      {/* SHARED FOOTER */}
      <Footer />
    </>
  );
}

export default Login;
