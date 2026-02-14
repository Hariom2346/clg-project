import React from "react";
import {
  Stethoscope,
  ClipboardList,
  UserPlus,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="min-vh-100 bg-light">
      <header className="bg-white shadow-sm">
        <nav className="navbar navbar-expand-md navbar-light">
          <div className="container">
            <a className="navbar-brand d-flex align-items-center" href="#">
              <Stethoscope className="text-success" size={32} />
              <span className="ms-2 fw-bold">Vaidyavarta</span>
            </a>
            <div className="collapse navbar-collapse justify-content-end">
              <ul className="navbar-nav">
                <li className="nav-item">
                  <a className="nav-link" href="#features">
                    {" "}
                    Features{" "}
                  </a>
                </li>
                <li className="nav-item">
                  <a className="nav-link" href="#register">
                    {" "}
                    Register{" "}
                  </a>
                </li>
                <li className="nav-item">
                  <a className="nav-link" href="#contact">
                    {" "}
                    Contact{" "}
                  </a>
                </li>
                <li className="nav-item ms-3">
                  <a className="btn btn-success rounded-pill" href="/login">
                    Login
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </header>

      <section className="py-5 text-center">
        <div className="container py-5">
          <h1 className="display-4 fw-bold mb-4">
            {" "}
            Your Health Journey Starts Here{" "}
          </h1>
          <p className="lead mb-4 mx-auto" style={{ maxWidth: "700px" }}>
            Connecting patients with healthcare professionals for better
            healthcare management
          </p>
          <button
            className="btn btn-success btn-lg d-inline-flex align-items-center"
            onClick={() => (window.location.href = "#register")}
          >
            Get Started <ChevronRight className="ms-2" />
          </button>
        </div>
      </section>

      <section id="features" className="py-5 bg-white">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">Health Related Notes</h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card h-100 border-0 bg-light">
                <div className="card-body text-center">
                  <ClipboardList className="text-success mb-3" size={48} />
                  <h3 className="h4 mb-3">Digital Health Records</h3>
                  <p className="text-muted">
                    Securely store and access your medical history anytime,
                    anywhere.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 bg-light">
                <div className="card-body text-center">
                  <Stethoscope className="text-success mb-3" size={48} />
                  <h3 className="h4 mb-3">Expert Consultation</h3>
                  <p className="text-muted">
                    Connect with qualified healthcare professionals instantly.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 bg-light">
                <div className="card-body text-center">
                  <UserPlus className="text-success mb-3" size={48} />
                  <h3 className="h4 mb-3">AI-Powered Doctor Recommendations</h3>
                  <p className="text-muted">
                    Let our AI analyze your health concerns and recommend the
                    most suitable doctors for your needs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="register" className="py-5 bg-light">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">Join Vaidyavarta</h2>
          <div className="row g-4 justify-content-center">
            <div className="col-md-5">
              <div className="card shadow-sm border-0 h-100 card-patient">
                <div className="card-body p-5">
                  <div className="text-center mb-4">
                    <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-flex mb-3">
                      <UserPlus className="text-success" size={32} />
                    </div>
                    <h3 className="h4 mb-3">For Patients</h3>
                    <p className="text-muted mb-4">
                      Access your medical records, book appointments, and
                      connect with doctors.
                    </p>
                  </div>
                  <button
                    className="btn btn-success w-100 py-3 rounded-pill"
                    onClick={() => navigate("/patientsignin")}
                  >
                    Register as Patient
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-5">
              <div className="card shadow-sm border-0 h-100 card-doctor">
                <div className="card-body p-5">
                  <div className="text-center mb-4">
                    <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-flex mb-3">
                      <Stethoscope className="text-success" size={32} />
                    </div>
                    <h3 className="h4 mb-3">For Doctors</h3>
                    <p className="text-muted mb-4">
                      Manage your practice, connect with patients, and grow your
                      network.
                    </p>
                  </div>
                  <button
                    className="btn btn-success w-100 py-3 rounded-pill"
                    onClick={() => navigate("/doctorsignin")}
                  >
                    Register as Doctor
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-dark text-white py-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start">
                <Stethoscope className="text-success" size={32} />
                <span className="ms-2 h5 mb-0">Vaidyavarta</span>
              </div>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <div className="d-flex gap-3 justify-content-center justify-content-md-end">
                <a href="#" className="text-white text-decoration-none">
                  {" "}
                  Privacy Policy{" "}
                </a>
                <a href="#" className="text-white text-decoration-none">
                  {" "}
                  Terms of Service{" "}
                </a>
                <a href="#" className="text-white text-decoration-none">
                  {" "}
                  Contact{" "}
                </a>
              </div>
            </div>
          </div>
          <div className="text-center mt-4">
            <small className="text-white">
              © {new Date().getFullYear()} Vaidyavarta. All rights reserved.
            </small>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
