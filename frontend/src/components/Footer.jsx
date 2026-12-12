
import { Link } from "react-router-dom";
import { BriefcaseBusiness, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="ws-footer bg-dark text-white pt-5 pb-3">
      <div className="container">

        <div className="row g-4 pb-4">

          <div className="col-md-5">
            <h4 className="fw-bold d-flex align-items-center gap-2">
              <BriefcaseBusiness size={26} className="text-primary" />
              WorkSphere
            </h4>

            <p className="text-white-50 mt-3">
              WorkSphere helps teams manage projects, organize tasks,
              collaborate with colleagues and track work progress
              from one platform.
            </p>
          </div>

          <div className="col-md-3">
            <h6 className="fw-bold mb-3">Quick Links</h6>

            <div className="d-flex flex-column gap-2">
              <Link to="/">Home</Link>
              <Link to="/#company-contact">Company & Contact</Link>
              <Link to="/login">Login</Link>
              <Link to="/register-company">Register Company</Link>
            </div>
          </div>

          <div className="col-md-4">
            <h6 className="fw-bold mb-3">Contact Us</h6>

            <p className="text-white-50">
              <Mail size={17} className="me-2" />
              support@worksphere.com
            </p>

            <p className="text-white-50">
              <MapPin size={17} className="me-2" />
              India
            </p>
          </div>

        </div>

        <hr className="border-secondary" />

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <small className="text-white-50">
            © {new Date().getFullYear()} WorkSphere. All rights reserved.
          </small>

          <a href="#top" className="text-white text-decoration-none small">
            Back to top ↑
          </a>
        </div>

      </div>
    </footer>
  );
}
