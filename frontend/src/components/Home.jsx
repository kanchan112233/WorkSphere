
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  ArrowRight,
  FolderKanban,
  CheckSquare,
  Users,
  BarChart3,
  ShieldCheck,
  Zap,
  Mail,
  MapPin,
} from "lucide-react";

import Navbar from "./Navbar";
import Footer from "./Footer";
import "./Home.css";

export default function Home() {
  const features = [
    {
      icon: FolderKanban,
      title: "Project Management",
      description:
        "Organize projects, track progress and keep every project moving in the right direction.",
    },
    {
      icon: CheckSquare,
      title: "Task Management",
      description:
        "Create tasks, assign responsibilities, set priorities and monitor task status.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description:
        "Bring your team together and make it easier to manage people and responsibilities.",
    },
    {
      icon: BarChart3,
      title: "Progress Tracking",
      description:
        "Get a clear overview of projects, tasks and team activities in one workspace.",
    },
  ];

  return (
    <div className="home-page" id="top">
      {/* SHARED NAVBAR */}
      <Navbar />

      <main>
        {/* HERO SECTION */}
        <section className="home-hero" id="home">
          <div className="home-hero-container">
            <div className="home-hero-content">
              <div className="home-eyebrow">
                <Zap size={15} />
                SIMPLE. ORGANIZED. PRODUCTIVE.
              </div>

              <h1>
                Manage your work.
                <span> Empower your team.</span>
              </h1>

              <p>
                WorkSphere is a project and task management platform that
                helps companies organize projects, manage teams and track
                everyday work — all in one place.
              </p>

              <div className="home-hero-actions">
                <Link
                  to="/register-company"
                  className="home-primary-button"
                >
                  Get Started <ArrowRight size={18} />
                </Link>

                <a
                  href="#company-contact"
                  className="home-secondary-button"
                >
                  Explore WorkSphere
                </a>
              </div>

              <div className="home-trust-note">
                <ShieldCheck size={18} />
                Company access is activated after Super Admin approval.
              </div>
            </div>

            {/* DASHBOARD PREVIEW */}
            <div className="home-hero-visual">
              <div className="home-dashboard-preview">
                <div className="preview-top">
                  <div className="preview-brand">
                    <span className="preview-brand-icon">
                      <BriefcaseBusiness size={17} />
                    </span>
                    <strong>WorkSphere</strong>
                  </div>

                  <span className="preview-status">Workspace</span>
                </div>

                <div className="preview-welcome">
                  <span>WORKSPACE OVERVIEW</span>
                  <h3>Good work starts here.</h3>
                  <p>Keep your projects and team on track.</p>
                </div>

                <div className="preview-stats">
                  <div className="preview-stat">
                    <span className="preview-stat-icon purple">
                      <FolderKanban size={18} />
                    </span>
                    <small>Projects</small>
                    <strong>Organized</strong>
                  </div>

                  <div className="preview-stat">
                    <span className="preview-stat-icon green">
                      <CheckSquare size={18} />
                    </span>
                    <small>Tasks</small>
                    <strong>On track</strong>
                  </div>

                  <div className="preview-stat">
                    <span className="preview-stat-icon orange">
                      <Users size={18} />
                    </span>
                    <small>Team</small>
                    <strong>Connected</strong>
                  </div>
                </div>

                <div className="preview-task-box">
                  <div className="preview-task-heading">
                    <strong>Team productivity</strong>
                    <span>Stay organized</span>
                  </div>

                  <div className="preview-progress">
                    <span />
                  </div>

                  <div className="preview-task-footer">
                    <span>Projects and tasks</span>
                    <span>One workspace</span>
                  </div>
                </div>

                <div className="preview-bottom">
                  <span>
                    <span className="preview-dot" />
                    All work in one place
                  </span>
                  <ShieldCheck size={17} />
                </div>
              </div>

              <div className="home-floating-card">
                <span className="floating-icon">
                  <CheckSquare size={19} />
                </span>

                <div>
                  <strong>Work made simpler</strong>
                  <small>Plan. Assign. Complete.</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="home-features section-container" id="features">
          <div className="home-section-heading">
            <span>WHAT YOU CAN DO</span>

            <h2>Everything your team needs to work better</h2>

            <p>
              Manage your daily workflow with simple tools designed to keep
              your company organized and productive.
            </p>
          </div>

          <div className="home-feature-grid">
            {features.map(({ icon: Icon, title, description }) => (
              <article className="home-feature-card" key={title}>
                <div className="home-feature-icon">
                  <Icon size={23} />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="home-how-section">
          <div className="section-container home-how-content">
            <div>
              <span className="home-section-label">GET STARTED</span>

              <h2>Your workspace, just a few steps away.</h2>

              <p>
                Register your company, submit your details for approval
                and start managing your team's work once your company
                is approved.
              </p>
            </div>

            <div className="home-steps">
              <div className="home-step">
                <span>01</span>
                <div>
                  <h3>Register your company</h3>
                  <p>Submit your company and administrator details.</p>
                </div>
              </div>

              <div className="home-step">
                <span>02</span>
                <div>
                  <h3>Get approval</h3>
                  <p>The WorkSphere Super Admin reviews your request.</p>
                </div>
              </div>

              <div className="home-step">
                <span>03</span>
                <div>
                  <h3>Start managing work</h3>
                  <p>Log in and set up your company workspace.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="home-cta section-container">
          <div>
            <span>READY TO GET ORGANIZED?</span>

            <h2>Bring your team's work together.</h2>

            <p>
              Create your company request and take the first step with
              WorkSphere.
            </p>
          </div>

          <Link to="/register-company" className="home-cta-button">
            Register Your Company <ArrowRight size={18} />
          </Link>
        </section>

        {/* COMPANY INFORMATION AND CONTACT */}
        <section
          className="company-contact-section"
          id="company-contact"
        >
          <div className="section-container">
            <div className="company-contact-heading">
              <span>ABOUT WORKSPHERE</span>

              <h2>One workspace. Better teamwork.</h2>

              <p>
                WorkSphere helps businesses simplify their daily
                operations by bringing project management, task
                tracking and team collaboration together on one platform.
              </p>
            </div>

            <div className="company-contact-grid">
              {/* COMPANY INFORMATION */}
              <div className="company-info-card">
                <div className="company-info-icon">
                  <BriefcaseBusiness size={25} />
                </div>

                <h3>About Our Platform</h3>

                <p>
                  WorkSphere is designed to help companies organize
                  projects, assign tasks, manage employees and monitor
                  work progress. Our goal is to make workplace
                  collaboration simple, transparent and efficient.
                </p>

                <div className="company-info-points">
                  <span>
                    <ShieldCheck size={17} />
                    Role-based access
                  </span>

                  <span>
                    <Users size={17} />
                    Organized team management
                  </span>

                  <span>
                    <CheckSquare size={17} />
                    Centralized task tracking
                  </span>
                </div>
              </div>

              {/* CONTACT INFORMATION */}
              <div className="company-contact-card">
                <span className="company-contact-label">
                  GET IN TOUCH
                </span>

                <h3>Contact WorkSphere</h3>

                <p>
                  Have a question about company registration or using
                  WorkSphere? Get in touch with our support team.
                </p>

                <div className="contact-detail">
                  <span className="contact-detail-icon">
                    <Mail size={19} />
                  </span>

                  <div>
                    <small>Email Support</small>
                    <a href="mailto:support@worksphere.com">
                      support@worksphere.com
                    </a>
                  </div>
                </div>

                <div className="contact-detail">
                  <span className="contact-detail-icon">
                    <MapPin size={19} />
                  </span>

                  <div>
                    <small>Location</small>
                    <strong>India</strong>
                  </div>
                </div>

                <Link
                  to="/register-company"
                  className="contact-register-link"
                >
                  Register your company <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SHARED FOOTER */}
      <Footer />
    </div>
  );
}
