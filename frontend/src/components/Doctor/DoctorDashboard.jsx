import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Calendar,
  Clock,
  FileText,
  User,
  Bell,
  MessageSquare,
  PieChart,
  Settings,
  LogOut,
  Users,
  Activity,
  ClipboardList,
  Stethoscope,
} from "lucide-react";
import Chat from '../Chat/Chat'
import { Link } from "react-router-dom";

function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const doctorId = localStorage.getItem("userID");
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const email = localStorage.getItem("email");
    // console.log(email)
    setEmail(email);
  }, []);

  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [newPrescription, setNewPrescription] = useState({
    patientId: "",
    medications: "",
    patientEmail: "",
    timeOfDay: "",
    beforeAfterMeal: "",
    description: "",
  });

  // Fetch patients on component mount
  useEffect(() => {
    axios
      .get("http://localhost:80/api/patients")
      .then((response) => {
        setPatients(response.data);
      })
      .catch((error) => {
        console.error("Error fetching patients:", error);
      });
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const response = await axios.get(
        `http://localhost:80/api/prescriptions/doctor/${doctorId}`
      );

      // Log the response for debugging
      console.log("Fetched prescriptions:", response.data);

      setNewPrescription({
        patientEmail: "",
        medications: "",
        timeOfDay: "",
        beforeAfterMeal: "",
        description: "",
      });

      // Check if response data is an array and set it accordingly
      if (Array.isArray(response.data)) {
        setPrescriptions(response.data);
      } else {
        setPrescriptions([]); // Set to an empty array if data isn't valid
      }
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      // You can display the error in the UI, for example:
      alert("An error occurred while fetching prescriptions.");
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handlePrescriptionSubmit = async () => {
    if (
      !newPrescription.patientEmail ||
      !newPrescription.medications ||
      !doctorId
    ) {
      console.error("Error: Missing required fields.");
      return;
    }

    const requestData = {
      patientEmail: newPrescription.patientEmail,
      doctorId, // Make sure this value is set
      medications: newPrescription.medications,
      time_of_day: newPrescription.timeOfDay, // Example, it should be chosen by the user
      before_after_meal: newPrescription.beforeAfterMeal, // Example, it should be chosen by the user
      description: newPrescription.description, // Example, it should be filled in by the user
    };

    console.log("Submitting prescription:", requestData);

    try {
      const response = await axios.post(
        "http://localhost/api/prescriptions",
        requestData
      );
      fetchPrescriptions();
      console.log("Prescription added:", response.data);
    } catch (error) {
      console.error(
        "Error adding prescription:",
        error.response ? error.response.data : error.message
      );
    }
  };

  const handleDeletePrescription = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this prescription?"
    );
    if (!confirmDelete) return;

    try {
      const response = await axios.delete(
        `http://localhost:80/api/prescriptions/${id}`
      );
      if (response.status === 200) {
        setPrescriptions((prev) =>
          prev.filter((prescription) => prescription.id !== id)
        );
      } else {
        console.error("Failed to delete prescription:", response.data);
      }
    } catch (error) {
      console.error("Error deleting prescription:", error);
      alert("Failed to delete prescription. Please try again.");
    }
  };

  // Sample data - replace with API data later
  const upcomingAppointments = [
    {
      id: 1,
      patientName: "Rahul Patel",
      date: "2025-06-15",
      time: "10:30 AM",
      reason: "Regular Checkup",
      status: "confirmed",
    },
    {
      id: 2,
      patientName: "Priya Shah",
      date: "2025-06-15",
      time: "11:30 AM",
      reason: "Follow-up",
      status: "confirmed",
    },
  ];

  const recentPatients = [
    {
      id: 1,
      name: "Rahul Patel",
      lastVisit: "2025-06-01",
      condition: "Hypertension",
      nextAppointment: "2025-06-15",
    },
    {
      id: 2,
      name: "Priya Shah",
      lastVisit: "2025-05-28",
      condition: "Diabetes",
      nextAppointment: "2025-06-15",
    },
  ];

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    localStorage.removeItem("userID");
    navigate("/");
  };

  return (
    <div className="min-vh-100 bg-light">
      {/* Header */}
      <header className="bg-white shadow-sm sticky-top">
        <nav className="navbar navbar-expand-lg navbar-light">
          <div className="container-fluid">
            <a className="navbar-brand d-flex align-items-center" href="#">
              <Stethoscope className="text-success" size={32} />
              <span className="ms-2 fw-bold">Vaidyavarta</span>
            </a>

            <div className="d-flex align-items-center">
              {/* <div className="dropdown me-3">
                <a href="#" className="position-relative text-dark" id="notificationsDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                  <Bell size={20} />
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    3
                  </span>
                </a>
                <ul className="dropdown-menu dropdown-menu-end shadow" aria-labelledby="notificationsDropdown">
                  <li><h6 className="dropdown-header">Notifications</h6></li>
                  <li><a className="dropdown-item" href="#">New appointment request</a></li>
                  <li><a className="dropdown-item" href="#">Patient message received</a></li>
                  <li><a className="dropdown-item" href="#">Appointment cancelled</a></li>
                </ul>
              </div> */}

              <div className="dropdown">
                <a
                  href="#"
                  className="d-flex align-items-center text-decoration-none dropdown-toggle"
                  id="userDropdown"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <div className="bg-success bg-opacity-10 rounded-circle p-2 me-2">
                    <User className="text-success" size={20} />
                  </div>
                  <span className="d-none d-md-inline text-success">
                    {email}
                  </span>
                </a>
                <ul
                  className="dropdown-menu dropdown-menu-end shadow"
                  aria-labelledby="userDropdown"
                >
                  <li>
                    <Link className="dropdown-item" to="/doctor-profile">
                      <User size={16} className="me-2" /> Profile
                    </Link>
                  </li>
                  {/* <li>
                    <a className="dropdown-item" href="#">
                      <Settings size={16} className="me-2" /> Settings
                    </a>
                  </li> */}
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <a
                      className="dropdown-item"
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleLogout();
                      }}
                    >
                      <LogOut size={16} className="me-2" /> Sign out
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div
            className="col-md-3 col-lg-2 d-md-block bg-white sidebar collapse"
            id="sidebarMenu"
          >
            <div className="position-sticky pt-3">
              <ul className="nav flex-column">
                <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "overview"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("overview")}
                  >
                    <PieChart size={18} className="me-2" />
                    <span>Overview</span>
                  </a>
                </li>
                {/* <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "appointments"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("appointments")}
                  >
                    <Calendar size={18} className="me-2" />
                    <span>Appointments</span>
                  </a>
                </li> */}
                {/* <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "patients"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("patients")}
                  >
                    <Users size={18} className="me-2" />
                    <span>Patients</span>
                  </a>
                </li> */}
                <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "prescriptions"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("prescriptions")}
                  >
                    <ClipboardList size={18} className="me-2" />
                    <span>Prescriptions</span>
                  </a>
                </li>
                <li className="nav-item">
                                  <a
                                    className={`nav-link d-flex align-items-center py-3 ${
                                      activeTab === "messages"
                                        ? "active text-success"
                                        : "text-dark"
                                    }`}
                                    href="#"
                                    onClick={() => setActiveTab("messages")}
                                  >
                                    <MessageSquare size={18} className="me-2" />
                                    <span>Messages</span>
                                  </a>
                                </li>
                {/* <li className="nav-item">
                  <a 
                    className={`nav-link d-flex align-items-center py-3 ${activeTab === 'messages' ? 'active text-success' : 'text-dark'}`} 
                    href="#"
                    onClick={() => setActiveTab('messages')}
                  >
                    <MessageSquare size={18} className="me-2" />
                    <span>Messages</span>
                  </a>
                </li> */}
                <li className="nav-item mt-4">
                  {/* <a
                    className="nav-link d-flex align-items-center py-3 text-dark"
                    href="#"
                  >
                    <Settings size={18} className="me-2" />
                    <span>Settings</span>
                  </a> */}
                </li>
                <li className="nav-item">
                  <a
                    className="nav-link d-flex align-items-center py-3 text-dark"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLogout();
                    }}
                  >
                    <LogOut size={18} className="me-2" />
                    <span>Sign Out</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Content */}
          <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
            {/* Welcome Banner */}
            <div className="bg-white p-4 rounded-3 shadow-sm mb-4">
              <div className="row align-items-center">
                <div className="col-md-6">
                  <h1 className="h3 mb-1">Welcome back!</h1>
                  <p className="text-muted mb-0">
                    Here's what's happening with your practice today
                  </p>
                </div>
                {/* <div className="col-md-6 text-md-end">
                  <button className="btn btn-success d-inline-flex align-items-center">
                    <Calendar size={16} className="me-2" />
                    View Schedule
                  </button>
                </div> */}
              </div>
            </div>

            {/* Dashboard Content */}
            {activeTab === "overview" && (
              <div>
                {/* Stats Cards */}
                {/* <div className="row g-4 mb-4">
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <Calendar className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              Today's
                            </h6>
                            <h2 className="card-title h4 mb-0">
                              8 Appointments
                            </h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">Next: 10:30 AM</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <Users className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              Total
                            </h6>
                            <h2 className="card-title h4 mb-0">150 Patients</h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">5 new this month</p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <Activity className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              Average
                            </h6>
                            <h2 className="card-title h4 mb-0">
                              12 Daily Visits
                            </h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          Up from last week
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <MessageSquare className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              New
                            </h6>
                            <h2 className="card-title h4 mb-0">5 Messages</h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          2 urgent consultations
                        </p>
                      </div>
                    </div>
                  </div>
                </div> */}

                {/* Upcoming Appointments */}
                {/* <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="mb-0">Today's Appointments</h5>
                      <a href="#" className="text-success text-decoration-none">
                        View all
                      </a>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th scope="col">Patient</th>
                            <th scope="col">Time</th>
                            <th scope="col">Reason</th>
                            <th scope="col">Status</th>
                            <th scope="col">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {upcomingAppointments.map((appointment) => (
                            <tr key={appointment.id}>
                              <td>{appointment.patientName}</td>
                              <td>{appointment.time}</td>
                              <td>{appointment.reason}</td>
                              <td>
                                <span className="badge bg-success">
                                  Confirmed
                                </span>
                              </td>
                              <td>
                                <div className="btn-group">
                                  <button className="btn btn-sm btn-outline-success">
                                    Start Session
                                  </button>
                                  <button className="btn btn-sm btn-outline-secondary ms-2">
                                    View Details
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div> */}

                {/* Recent Patients */}
                {/* <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="mb-0">Recent Patients</h5>
                      <a href="#" className="text-success text-decoration-none">
                        View all patients
                      </a>
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      {recentPatients.map((patient) => (
                        <div key={patient.id} className="col-md-6">
                          <div className="card h-100 border">
                            <div className="card-body">
                              <div className="d-flex align-items-center mb-3">
                                <div className="bg-success bg-opacity-10 p-2 rounded-circle me-3">
                                  <User className="text-success" size={24} />
                                </div>
                                <div>
                                  <h5 className="card-title mb-1">
                                    {patient.name}
                                  </h5>
                                  <p className="text-muted small mb-0">
                                    {patient.condition}
                                  </p>
                                </div>
                              </div>
                              <div className="row g-2">
                                <div className="col-6">
                                  <p className="text-muted small mb-1">
                                    Last Visit
                                  </p>
                                  <p className="mb-0">
                                    {formatDate(patient.lastVisit)}
                                  </p>
                                </div>
                                <div className="col-6">
                                  <p className="text-muted small mb-1">
                                    Next Appointment
                                  </p>
                                  <p className="mb-0">
                                    {formatDate(patient.nextAppointment)}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-3">
                                <button className="btn btn-sm btn-outline-success me-2">
                                  View Records
                                </button>
                                <button className="btn btn-sm btn-outline-secondary">
                                  Send Message
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div> */}

                {/* Recent Prescriptions */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold mb-0">Recent Prescriptions</h2>
                  <a
                    href="#"
                    className="text-success text-decoration-none fw-medium"
                    onClick={() => setActiveTab("prescriptions")}
                  >
                    View all prescriptions
                  </a>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-body p-0">
                    <div className="row g-4 p-4">
                      {prescriptions.length > 0 ? (
                        prescriptions
                          .sort((a, b) => new Date(b.date) - new Date(a.date))
                          .map((prescription) => (
                            <div key={prescription.id} className="col-md-6">
                              <div className="card border-0 bg-light h-100">
                                <div className="card-body p-4">
                                  <div className="d-flex align-items-center mb-3">
                                    <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                                      <ClipboardList
                                        className="text-success"
                                        size={24}
                                      />
                                    </div>
                                    <div>
                                      <h5 className="fw-bold mb-1">
                                        Patient Email:{" "}
                                        <span className="fw-normal text-muted small">
                                          {prescription.patientEmail}
                                        </span>
                                      </h5>
                                      <p className="text-muted small mb-0">
                                        Prescribed on{" "}
                                        {new Date(
                                          prescription.date
                                        ).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="mb-3">
                                    <p className="text-muted small mb-2 fw-bold">
                                      MEDICATIONS:
                                    </p>
                                    <ul className="list-unstyled">
                                      {Array.isArray(
                                        prescription.medications
                                      ) ? (
                                        prescription.medications.map(
                                          (med, index) => (
                                            <li
                                              key={index}
                                              className="d-flex mb-2"
                                            >
                                              <span className="me-2">•</span>
                                              <span>{med}</span>
                                            </li>
                                          )
                                        )
                                      ) : typeof prescription.medications ===
                                        "string" ? (
                                        prescription.medications
                                          .split(",")
                                          .map((med, index) => (
                                            <li
                                              key={index}
                                              className="d-flex mb-2"
                                            >
                                              <span className="me-2">•</span>
                                              <span>{med.trim()}</span>
                                            </li>
                                          ))
                                      ) : (
                                        <li>No medications listed</li>
                                      )}
                                    </ul>
                                  </div>

                                  {prescription.time_of_day && (
                                    <p className="text-muted small mb-1">
                                      <strong>Time of Day:</strong>{" "}
                                      {prescription.time_of_day}
                                    </p>
                                  )}

                                  {prescription.before_after_meal && (
                                    <p className="text-muted small mb-1">
                                      <strong>Before/After Meal:</strong>{" "}
                                      {prescription.before_after_meal}
                                    </p>
                                  )}

                                  {prescription.description && (
                                    <p className="text-muted small mb-3">
                                      <strong>Description:</strong>{" "}
                                      {prescription.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="col-12 py-4 text-center">
                          <div className="bg-light rounded p-4">
                            <p className="text-muted mb-0">
                              No prescriptions found.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Appointments Tab */}
            {activeTab === "appointments" && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 mb-0">Appointments Schedule</h2>
                  <button className="btn btn-success">
                    <Calendar size={16} className="me-2" />
                    Add Appointment Slot
                  </button>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <ul className="nav nav-tabs card-header-tabs">
                      <li className="nav-item">
                        <a className="nav-link active" href="#">
                          Today
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Upcoming
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Past
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th scope="col">Patient</th>
                            <th scope="col">Date</th>
                            <th scope="col">Time</th>
                            <th scope="col">Reason</th>
                            <th scope="col">Status</th>
                            <th scope="col">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {upcomingAppointments.map((appointment) => (
                            <tr key={appointment.id}>
                              <td>{appointment.patientName}</td>
                              <td>{formatDate(appointment.date)}</td>
                              <td>{appointment.time}</td>
                              <td>{appointment.reason}</td>
                              <td>
                                <span className="badge bg-success">
                                  Confirmed
                                </span>
                              </td>
                              <td>
                                <div className="btn-group">
                                  <button className="btn btn-sm btn-outline-success">
                                    Start Session
                                  </button>
                                  <button className="btn btn-sm btn-outline-secondary ms-2">
                                    Reschedule
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Patients Tab */}
            {activeTab === "patients" && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 mb-0">Patient Records</h2>
                  <div className="d-flex gap-2">
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search patients..."
                      />
                      <button className="btn btn-outline-secondary">
                        Search
                      </button>
                    </div>
                    <button className="btn btn-success">
                      <Users size={16} className="me-2" />
                      Add New Patient
                    </button>
                  </div>
                </div>

                <div className="row g-4">
                  {recentPatients.map((patient) => (
                    <div key={patient.id} className="col-md-6 col-lg-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                          <div className="d-flex align-items-center mb-3">
                            <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                              <User className="text-success" size={24} />
                            </div>
                            <div>
                              <h5 className="card-title mb-1">
                                {patient.name}
                              </h5>
                              <p className="text-muted small mb-0">
                                {patient.condition}
                              </p>
                            </div>
                          </div>
                          <div className="row g-3 mb-3">
                            <div className="col-6">
                              <p className="text-muted small mb-1">
                                Last Visit
                              </p>
                              <p className="fw-medium mb-0">
                                {formatDate(patient.lastVisit)}
                              </p>
                            </div>
                            <div className="col-6">
                              <p className="text-muted small mb-1">
                                Next Appointment
                              </p>
                              <p className="fw-medium mb-0">
                                {formatDate(patient.nextAppointment)}
                              </p>
                            </div>
                          </div>
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-outline-success flex-grow-1">
                              View Records
                            </button>
                            <button className="btn btn-sm btn-outline-secondary flex-grow-1">
                              Send Message
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prescriptions Tab */}
            {activeTab === "prescriptions" && (
              <div className="py-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold mb-0">Write a Prescription</h2>
                </div>

                {/* Write Prescription Card */}
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="text-muted small mb-2 fw-bold">
                        PATIENT:
                      </label>
                      <select
                        className="form-select border-0 bg-light p-3"
                        value={newPrescription.patientId}
                        onChange={(e) => {
                          const selectedPatient = patients.find(
                            (p) => p.patient_id == e.target.value
                          );
                          setNewPrescription({
                            ...newPrescription,
                            patientId: selectedPatient
                              ? selectedPatient.patient_id
                              : "",
                            patientEmail: selectedPatient
                              ? selectedPatient.patient_email
                              : "",
                          });
                        }}
                      >
                        <option value="">Select a Patient</option>
                        {patients.map((patient) => (
                          <option
                            key={patient.patient_id}
                            value={patient.patient_id}
                          >
                            {patient.patient_email}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="text-muted small mb-2 fw-bold">
                        MEDICATIONS:
                      </label>
                      <textarea
                        className="form-control border-0 bg-light p-3"
                        rows="3"
                        placeholder="Medicine Name"
                        value={newPrescription.medications}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            medications: e.target.value,
                          })
                        }
                      />
                    </div>

                    {/* Time of Day */}
                    <div className="mb-3">
                      <label className="text-muted small mb-2 fw-bold">
                        Time of Day:
                      </label>
                      <select
                        className="form-select border-0 bg-light p-3"
                        value={newPrescription.timeOfDay}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            timeOfDay: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Time</option>
                        <option value="morning">Morning</option>
                        <option value="evening">Evening</option>
                        <option value="both">Both</option>
                      </select>
                    </div>

                    {/* Before/After Meal */}
                    <div className="mb-3">
                      <label className="text-muted small mb-2 fw-bold">
                        Before or After Meal:
                      </label>
                      <select
                        className="form-select border-0 bg-light p-3"
                        value={newPrescription.beforeAfterMeal}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            beforeAfterMeal: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Option</option>
                        <option value="before">Before</option>
                        <option value="after">After</option>
                        <option value="none">None</option>
                      </select>
                    </div>

                    {/* Description */}
                    <div className="mb-3">
                      <label className="text-muted small mb-2 fw-bold">
                        Description:
                      </label>
                      <textarea
                        className="form-control border-0 bg-light p-3"
                        rows="3"
                        placeholder="Additional instructions"
                        value={newPrescription.description}
                        onChange={(e) =>
                          setNewPrescription({
                            ...newPrescription,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>

                    <button
                      className="btn btn-success px-4 py-2"
                      onClick={handlePrescriptionSubmit}
                    >
                      Submit Prescription
                    </button>
                  </div>
                </div>

                {/* Recent Prescriptions */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold mb-0">Recent Prescriptions</h2>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-body p-0">
                    <div className="row g-4 p-4">
                      {prescriptions.length > 0 ? (
                        prescriptions
                          .sort((a, b) => new Date(b.date) - new Date(a.date))
                          .map((prescription) => (
                            <div key={prescription.id} className="col-md-6">
                              <div className="card border-0 bg-light h-100">
                                <div className="card-body p-4">
                                  <div className="d-flex align-items-center mb-3">
                                    <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                                      <ClipboardList
                                        className="text-success"
                                        size={24}
                                      />
                                    </div>
                                    <div>
                                      <h5 className="fw-bold mb-1">
                                        Patient Email:{" "}
                                        <span className="fw-normal text-muted small">
                                          {prescription.patientEmail}
                                        </span>
                                      </h5>
                                      <p className="text-muted small mb-0">
                                        Prescribed on{" "}
                                        {new Date(
                                          prescription.date
                                        ).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="mb-3">
                                    <p className="text-muted small mb-2 fw-bold">
                                      MEDICATIONS:
                                    </p>
                                    <ul className="list-unstyled">
                                      {Array.isArray(
                                        prescription.medications
                                      ) ? (
                                        prescription.medications.map(
                                          (med, index) => (
                                            <li
                                              key={index}
                                              className="d-flex mb-2"
                                            >
                                              <span className="me-2">•</span>
                                              <span>{med}</span>
                                            </li>
                                          )
                                        )
                                      ) : typeof prescription.medications ===
                                        "string" ? (
                                        prescription.medications
                                          .split(",")
                                          .map((med, index) => (
                                            <li
                                              key={index}
                                              className="d-flex mb-2"
                                            >
                                              <span className="me-2">•</span>
                                              <span>{med.trim()}</span>
                                            </li>
                                          ))
                                      ) : (
                                        <li>No medications listed</li>
                                      )}
                                    </ul>
                                  </div>

                                  {prescription.time_of_day && (
                                    <p className="text-muted small mb-1">
                                      <strong>Time of Day:</strong>{" "}
                                      {prescription.time_of_day}
                                    </p>
                                  )}

                                  {prescription.before_after_meal && (
                                    <p className="text-muted small mb-1">
                                      <strong>Before/After Meal:</strong>{" "}
                                      {prescription.before_after_meal}
                                    </p>
                                  )}

                                  {prescription.description && (
                                    <p className="text-muted small mb-3">
                                      <strong>Description:</strong>{" "}
                                      {prescription.description}
                                    </p>
                                  )}

                                  <div>
                                    <button
                                      className="btn btn-sm btn-outline-danger px-3"
                                      onClick={() =>
                                        handleDeletePrescription(
                                          prescription.id
                                        )
                                      }
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="col-12 py-4 text-center">
                          <div className="bg-light rounded p-4">
                            <p className="text-muted mb-0">
                              No prescriptions found.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* Messages Tab */}
            {activeTab === "messages" && (
              <Chat />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;
