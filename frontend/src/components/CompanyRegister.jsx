
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Users,
  ClipboardCheck,
  ShieldCheck,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

import Navbar from "./Navbar";
import Footer from "./Footer";

const API = "http://localhost:8080/api/v1/companies/register";

export default function CompanyRegister() {
  const [form, setForm] = useState({
    name: "",
    slug: "",
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "slug"
          ? value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
          : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
          admin: {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            password: form.password
          }
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(
        "Your registration request has been submitted successfully. You can log in after Super Admin approval."
      );

      setForm({
        name: "",
        slug: "",
        firstName: "",
        lastName: "",
        email: "",
        password: ""
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="ws-register-page">
        <div className="container">
          <div className="row align-items-center justify-content-between g-5">

            {/* LEFT CONTENT */}
            <div className="col-lg-5">
              <div className="ws-register-intro">

                <span className="ws-register-eyebrow">
                  <Building2 size={16} />
                  WORKSPHERE FOR BUSINESS
                </span>

                <h1>
                  Build better work.
                  <span> Together.</span>
                </h1>

                <p className="ws-register-description">
                  Create your company workspace and bring your entire
                  team together. Organize projects, manage tasks, and
                  keep everyone moving towards the same goals.
                </p>

                <div className="ws-register-benefits">

                  <div className="ws-benefit">
                    <div className="ws-benefit-icon">
                      <ClipboardCheck size={21} />
                    </div>
                    <div>
                      <h6>Project Management</h6>
                      <p>Plan projects and track every task in one place.</p>
                    </div>
                  </div>

                  <div className="ws-benefit">
                    <div className="ws-benefit-icon">
                      <Users size={21} />
                    </div>
                    <div>
                      <h6>Team Collaboration</h6>
                      <p>Connect employees and organize responsibilities.</p>
                    </div>
                  </div>

                  <div className="ws-benefit">
                    <div className="ws-benefit-icon">
                      <ShieldCheck size={21} />
                    </div>
                    <div>
                      <h6>Controlled Workspace Access</h6>
                      <p>Your company workspace is activated after approval.</p>
                    </div>
                  </div>

                </div>

                <div className="ws-register-trust">
                  <CheckCircle2 size={18} />
                  Simple setup. Organized teamwork. Better productivity.
                </div>

              </div>
            </div>

            {/* RIGHT FORM */}
            <div className="col-lg-6 col-xl-6">
              <div className="ws-register-card">

                <div className="ws-register-card-header">
                  <div>
                    <span className="ws-form-step">COMPANY REGISTRATION</span>
                    <h2>Create your workspace</h2>
                    <p>Enter your company and administrator details.</p>
                  </div>

                  <div className="ws-form-icon">
                    <Building2 size={27} />
                  </div>
                </div>

                {message && (
                  <div className="alert alert-success small" role="alert">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="alert alert-danger small" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>

                  <div className="ws-form-section-title">
                    <span>01</span>
                    Company details
                  </div>

                  <div className="mb-3">
                    <label className="ws-field-label">Company name</label>
                    <input
                      className="form-control ws-form-control"
                      name="name"
                      type="text"
                      placeholder="e.g. ABC Technologies"
                      value={form.name}
                      onChange={handleChange}
                      autoComplete="organization"
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="ws-field-label">Company URL / Slug</label>
                    <div className="input-group">
                      <span className="input-group-text ws-slug-prefix">
                        worksphere/
                      </span>
                      <input
                        className="form-control ws-form-control"
                        name="slug"
                        type="text"
                        placeholder="abc-technologies"
                        value={form.slug}
                        onChange={handleChange}
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                        title="Use lowercase letters, numbers, and single hyphens between words."
                        required
                      />
                    </div>
                    <div className="ws-field-help">
                      Use lowercase letters, numbers, and hyphens.
                    </div>
                  </div>

                  <div className="ws-form-divider" />

                  <div className="ws-form-section-title">
                    <span>02</span>
                    Administrator details
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="ws-field-label">First name</label>
                      <input
                        className="form-control ws-form-control"
                        name="firstName"
                        type="text"
                        placeholder="First name"
                        value={form.firstName}
                        onChange={handleChange}
                        autoComplete="given-name"
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="ws-field-label">Last name</label>
                      <input
                        className="form-control ws-form-control"
                        name="lastName"
                        type="text"
                        placeholder="Last name"
                        value={form.lastName}
                        onChange={handleChange}
                        autoComplete="family-name"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="ws-field-label">Work email address</label>
                    <input
                      className="form-control ws-form-control"
                      name="email"
                      type="email"
                      placeholder="name@company.com"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="ws-field-label">Create password</label>
                    <input
                      className="form-control ws-form-control"
                      name="password"
                      type="password"
                      placeholder="Minimum 8 characters"
                      value={form.password}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />
                    <div className="ws-field-help">
                      Choose a password with at least 8 characters.
                    </div>
                  </div>

                  <div className="ws-approval-notice">
                    <ShieldCheck size={20} />
                    <div>
                      <strong>Super Admin approval required</strong>
                      <p>
                        Your request will be reviewed before your company
                        workspace is activated. Login access is available
                        after approval.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="ws-register-submit"
                    disabled={loading}
                  >
                    {loading ? "Submitting request..." : "Submit registration"}
                    {!loading && <ArrowRight size={18} />}
                  </button>

                </form>

                <div className="ws-register-login">
                  Already registered?
                  <Link to="/login"> Sign in to WorkSphere</Link>
                </div>

                <div className="ws-register-secure">
                  <ShieldCheck size={15} />
                  Your registration details are handled securely.
                </div>

              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
