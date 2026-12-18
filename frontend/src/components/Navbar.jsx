
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Menu, X } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const goToCompanyContact = () => {
    closeMenu();

    if (window.location.pathname === "/") {
      document.getElementById("company-contact")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      navigate("/#company-contact");
    }
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top ws-navbar">
      <div className="container">

        <Link
          to="/"
          className="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2"
          onClick={closeMenu}
        >
          <BriefcaseBusiness className="ws-brand-icon" size={27} />
          <span>WorkSphere</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">

            <li className="nav-item">
              <Link
                className="nav-link fw-semibold"
                to="/"
                onClick={closeMenu}
              >
                Home
              </Link>
            </li>

            <li className="nav-item">
              <button
                type="button"
                className="nav-link fw-semibold border-0 bg-transparent"
                onClick={goToCompanyContact}
              >
                Company & Contact
              </button>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link fw-semibold"
                to="/login"
                onClick={closeMenu}
              >
                Login
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="btn btn-primary px-4 rounded-3 ws-register-btn"
                to="/register-company"
                onClick={closeMenu}
              >
                Register
              </Link>
            </li>

          </ul>
        </div>

      </div>
    </nav>
  );
}
