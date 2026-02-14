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
  Heart,
  Activity,
  Pill,
  Stethoscope,
  AlarmClock,
  ClipboardList,
} from "lucide-react";
import Chat from '../Chat/Chat'
import { Link } from "react-router-dom";

function PatientDashboard() {
  const navigate = useNavigate();
  const patientId = localStorage.getItem("userID"); // Get from storage
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  // const { state } = useLocation();
  // const { doctorId, doctorName } = state;  // Destructure the passed state

  // console.log("Doctor ID:", doctorId);  // This should now log the doctorId
  // console.log("Doctor Name:", doctorName);  // This should log the doctorName
  

  //Health Metrice
  const [healthMetrics, setHealthMetrics] = useState([]);
  const [newReading, setNewReading] = useState({
    type: "",
    value: "",
    unit: "",
  });
  const [editingMetricId, setEditingMetricId] = useState(null);
  const [updatedMetric, setUpdatedMetric] = useState({
    type: "",
    value: "",
    unit: "",
    recorded_date: "",
  });

  // Function to fetch health metrics from API
  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = sessionStorage.getItem("token"); // Get auth token if required
      if (!token) {
        setError("Unauthorized: No token found.");
        setLoading(false);
        return;
      }

      const res = await axios.get(
        "http://localhost:80/api/patient/health-metrics",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Fetched Metrics:", res.data);

      // Sort by most recent date (descending)
      const sortedMetrics = res.data.sort(
        (a, b) => new Date(b.recorded_date) - new Date(a.recorded_date)
      );

      setHealthMetrics(sortedMetrics);
    } catch (err) {
      console.error("Error fetching health metrics:", err);
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleEditClick = (metric) => {
    setEditingMetricId(metric.id);
    setUpdatedMetric({
      type: metric.type,
      value: metric.value,
      unit: metric.unit,
      recorded_date: metric.recorded_date,
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatedMetric((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = async () => {
    try {
      if (!editingMetricId) {
        console.error("Error: No metric selected for editing");
        return;
      }

      await axios.put(
        `http://localhost:80/api/patient/health-metrics/${editingMetricId}`,
        updatedMetric,
        { headers: { "Content-Type": "application/json" } }
      );

      setHealthMetrics((prev) =>
        prev.map((metric) =>
          metric.id === editingMetricId
            ? { ...metric, ...updatedMetric }
            : metric
        )
      );

      setEditingMetricId(null);
    } catch (error) {
      console.error("Error updating metric:", error);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this metric?"
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost/api/patient/health-metrics/${id}`);
      setHealthMetrics((prevMetrics) =>
        prevMetrics.filter((metric) => metric.id !== id)
      );
    } catch (error) {
      console.error("Error deleting metric:", error);
    }
  };

  //Prescription
  const [prescriptions, setPrescriptions] = useState([]);

  const fetchPrescriptions = async () => {
    try {
      const response = await axios.get(
        `http://localhost:80/api/prescriptions/patient/${patientId}` //api to fetch prescriptions for doctors
      );
      console.log("Fetched Prescriptions:", response.data);
      if (Array.isArray(response.data)) {
        setPrescriptions(response.data);
      } else {
        console.error("Unexpected API response format:", response.data);
        setPrescriptions([]); // Ensure state is set to an empty array if invalid
      }
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
    }
  };

  useEffect(() => {
    if (patientId) fetchPrescriptions();
  }, [patientId]);

  const handleDeletePrescription = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this prescription? Delete only if you have taken medications as per the prescription."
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

  const addNewReading = async () => {
    try {
      const token = sessionStorage.getItem("token"); // Get token from local storage (or cookies)

      if (!token) {
        alert("You are not authenticated. Please log in.");
        return;
      }

      const res = await axios.post(
        "http://localhost:80/api/patient/health-metrics",
        newReading,
        {
          headers: {
            Authorization: `Bearer ${token}`, // Send token in headers
          },
        }
      );

      setHealthMetrics([...healthMetrics, res.data]);
      setNewReading({ type: "", value: "", unit: "" });
      fetchMetrics();
    } catch (error) {
      console.error("Error adding new reading:", error);
      alert("Failed to add health metric. Please try again.");
    }
  };

  // Sample data
  // const upcomingAppointments = [
  //   {
  //     id: 1,
  //     doctorName: "Dr. Sharma",
  //     specialty: "Cardiology",
  //     date: "2025-06-15",
  //     time: "10:30 AM",
  //     status: "upcoming",
  //   },
  //   {
  //     id: 2,
  //     doctorName: "Dr. Patel",
  //     specialty: "Dermatology",
  //     date: "2025-06-22",
  //     time: "2:00 PM",
  //     status: "upcoming",
  //   },
  // ];

  // const recentReports = [
  //   { id: 1, name: "Blood Test Report", date: "2025-05-28", type: "PDF" },
  //   { id: 2, name: "Chest X-Ray", date: "2025-05-15", type: "Image" },
  // ];

  // const formatDate = (dateString) => {
  //   const options = { year: "numeric", month: "long", day: "numeric" };
  //   return new Date(dateString).toLocaleDateString(undefined, options);
  // };

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = localStorage.getItem("email");
    // console.log(email)
    setEmail(email);
  }, []);

  // const location = useLocation();
  // const [chatDoctor, setChatDoctor] = useState(null);

  // useEffect(() => {
  //   if (location.state?.activeTab === "messages") {
  //     setActiveTab("messages");
  //     if (location.state.doctorId && location.state.doctorName) {
  //       setChatDoctor({
  //         id: location.state.doctorId,
  //         name: location.state.doctorName,
  //       });
  //     }
  //   }
  // }, [location.state]);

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
            <a
              className="navbar-brand d-flex align-items-center"
              href="/PatientDashboard"
            >
              <Stethoscope className="text-success" size={32} />
              <span className="ms-2 fw-bold">Vaidyavarta</span>
            </a>

            <div className="d-flex align-items-center">
              <div className="dropdown ">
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
                    <Link className="dropdown-item" to="/patient-profile">
                      <User size={16} className="me-2" /> Profile
                    </Link>
                  </li>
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
                <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "medications"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("medications")}
                  >
                    <Pill size={18} className="me-2" />
                    <span>Medications</span>
                  </a>
                </li>
                <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "health"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("health")}
                  >
                    <Activity size={18} className="me-2" />
                    <span>Health Metrics</span>
                  </a>
                </li>
                {/* <li className="nav-item">
                  <a
                    className={`nav-link d-flex align-items-center py-3 ${
                      activeTab === "records"
                        ? "active text-success"
                        : "text-dark"
                    }`}
                    href="#"
                    onClick={() => setActiveTab("records")}
                  >
                    <FileText size={18} className="me-2" />
                    <span>Medical Records</span>
                  </a>
                </li> */}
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
                {/* <li className="nav-item mt-4">
                  <a
                    className="nav-link d-flex align-items-center py-3 text-dark"
                    href="#"
                  >
                    <Settings size={18} className="me-2" />
                    <span>Settings</span>
                  </a>
                </li> */}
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
                    Here's a summary of your health information
                  </p>
                </div>
                <div className="col-md-6 text-md-end">
                  <button
                    className="btn btn-success d-inline-flex align-items-center me-2"
                    onClick={() => navigate("/photo")}
                  >
                    <Calendar size={16} className="me-2" />
                    Take Photo
                  </button>

                  <button
                    className="btn btn-success d-inline-flex align-items-center"
                    onClick={() => navigate("/video")}
                  >
                    <Calendar size={16} className="me-2" />
                    Record
                  </button>
                </div>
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
                              Upcoming
                            </h6>
                            <h2 className="card-title h4 mb-0">
                              2 Appointments
                            </h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          Next: Jun 15, 10:30 AM
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <Pill className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              Active
                            </h6>
                            <h2 className="card-title h4 mb-0">
                              2 Medications
                            </h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          Next dose: Today, 8:00 PM
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <Heart className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              Blood Pressure
                            </h6>
                            <h2 className="card-title h4 mb-0">120/80 mmHg</h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          Last updated: Jun 1, 2025
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">
                            <FileText className="text-success" size={24} />
                          </div>
                          <div>
                            <h6 className="card-subtitle text-muted mb-1">
                              Recent
                            </h6>
                            <h2 className="card-title h4 mb-0">2 Reports</h2>
                          </div>
                        </div>
                        <p className="card-text text-muted">
                          Last updated: May 28, 2025
                        </p>
                      </div>
                    </div>
                  </div>
                </div> */}

                {/* Appointments Section */}
                {/* <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="mb-0">Upcoming Appointments</h5>
                      <a
                        href="#"
                        className="text-success text-decoration-none"
                        onClick={() => setActiveTab("appointments")}
                      >
                        View all
                      </a>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th scope="col">Doctor</th>
                            <th scope="col">Specialty</th>
                            <th scope="col">Date</th>
                            <th scope="col">Time</th>
                            <th scope="col">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {upcomingAppointments.map((appointment) => (
                            <tr key={appointment.id}>
                              <td>{appointment.doctorName}</td>
                              <td>{appointment.specialty}</td>
                              <td>{formatDate(appointment.date)}</td>
                              <td>{appointment.time}</td>
                              <td>
                                <div className="btn-group">
                                  <button className="btn btn-sm btn-outline-secondary">
                                    Reschedule
                                  </button>
                                  <button className="btn btn-sm btn-outline-danger ms-2">
                                    Cancel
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

                {/* Medications Section */}
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="fw-bold mb-0">Current Medications</h5>
                      <a
                        href="#"
                        className="text-success text-decoration-none d-flex align-items-center"
                        onClick={() => setActiveTab("medications")}
                      >
                        View all
                      </a>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-4">
                    {prescriptions.length > 0 ? (
                        prescriptions
                          .sort(
                            (a, b) =>
                              new Date(b.recorded_date) -
                              new Date(a.recorded_date)
                          ) // Sort by date (latest first)
                          .slice(0, 4)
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
                                        Prescribed By:{" "}
                                        <span className="fw-normal text-muted small">
                                          {prescription.doctorName}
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

                                  <div className="mb-4">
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

                                  {/* Show the additional fields: Time of Day, Before/After Meal, and Description */}
                                  <div className="mb-4">
                                    {prescription.time_of_day && (
                                      <p className="text-muted small mb-2">
                                        <strong>Time of Day:</strong>{" "}
                                        {prescription.time_of_day}
                                      </p>
                                    )}
                                    {prescription.before_after_meal && (
                                      <p className="text-muted small mb-2">
                                        <strong>Before/After Meal:</strong>{" "}
                                        {prescription.before_after_meal}
                                      </p>
                                    )}
                                    {prescription.description && (
                                      <p className="text-muted small mb-2">
                                        <strong>Description:</strong>{" "}
                                        {prescription.description}
                                      </p>
                                    )}
                                  </div>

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

                {/* Health Metrics Section */}
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="fw-bold mb-0">Recent Health Metrics</h5>
                      <a
                        href="#"
                        className="text-success text-decoration-none"
                        onClick={() => setActiveTab("health")}
                      >
                        View all
                      </a>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-4">
                      {healthMetrics.length > 0 ? (
                        healthMetrics
                          .sort(
                            (a, b) =>
                              new Date(b.recorded_date) -
                              new Date(a.recorded_date)
                          ) // Sort by date (latest first)
                          .slice(0, 3) // Take only the most recent 3
                          .map((metric) => (
                            <div key={metric.id} className="col-md-4">
                              <div className="card border-0 bg-light h-100">
                                <div className="card-body text-center p-4">
                                  <div className="bg-success bg-opacity-10 p-3 rounded-circle d-inline-flex mb-3">
                                    <Activity
                                      className="text-success"
                                      size={24}
                                    />
                                  </div>
                                  <h6 className="card-title text-muted mb-2">
                                    {metric.type}
                                  </h6>
                                  <h3 className="fw-bold mb-2">
                                    {metric.value}{" "}
                                    <small className="fs-6 text-muted">
                                      {metric.unit}
                                    </small>
                                  </h3>
                                  <p className="text-muted small mb-0">
                                    Last updated:{" "}
                                    {new Date(
                                      metric.recorded_date
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="col-12 text-center py-4">
                          <p className="text-muted mb-0">
                            No health metrics available.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Appointments Tab
            {activeTab === "appointments" && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 mb-0">Appointments</h2>
                  <button className="btn btn-success">
                    <Calendar size={16} className="me-2" />
                    Book New Appointment
                  </button>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <ul className="nav nav-tabs card-header-tabs">
                      <li className="nav-item">
                        <a className="nav-link active" href="#">
                          Upcoming
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Past
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Cancelled
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th scope="col">Doctor</th>
                            <th scope="col">Specialty</th>
                            <th scope="col">Date</th>
                            <th scope="col">Time</th>
                            <th scope="col">Status</th>
                            <th scope="col">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {upcomingAppointments.map((appointment) => (
                            <tr key={appointment.id}>
                              <td>{appointment.doctorName}</td>
                              <td>{appointment.specialty}</td>
                              <td>{formatDate(appointment.date)}</td>
                              <td>{appointment.time}</td>
                              <td>
                                <span className="badge bg-success">
                                  Confirmed
                                </span>
                              </td>
                              <td>
                                <div className="btn-group">
                                  <button className="btn btn-sm btn-outline-secondary">
                                    Reschedule
                                  </button>
                                  <button className="btn btn-sm btn-outline-danger ms-2">
                                    Cancel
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
            )} */}

            {/* Medications Tab */}
            {activeTab === "medications" && (
              <div className="py-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold mb-0">Your Prescriptions</h2>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-body p-0">
                    <div className="row g-4 p-4">
                      {prescriptions.length > 0 ? (
                        prescriptions
                          .sort(
                            (a, b) =>
                              new Date(b.recorded_date) -
                              new Date(a.recorded_date)
                          ) // Sort by date (latest first)
                          .slice(0, 4)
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
                                        Prescribed By:{" "}
                                        <span className="fw-normal text-muted small">
                                          {prescription.doctorName}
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

                                  <div className="mb-4">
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

                                  {/* Show the additional fields: Time of Day, Before/After Meal, and Description */}
                                  <div className="mb-4">
                                    {prescription.time_of_day && (
                                      <p className="text-muted small mb-2">
                                        <strong>Time of Day:</strong>{" "}
                                        {prescription.time_of_day}
                                      </p>
                                    )}
                                    {prescription.before_after_meal && (
                                      <p className="text-muted small mb-2">
                                        <strong>Before/After Meal:</strong>{" "}
                                        {prescription.before_after_meal}
                                      </p>
                                    )}
                                    {prescription.description && (
                                      <p className="text-muted small mb-2">
                                        <strong>Description:</strong>{" "}
                                        {prescription.description}
                                      </p>
                                    )}
                                  </div>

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

            {/* Health Metrics Tab */}
            {activeTab === "health" && (
              <div className="py-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold mb-0">Health Metrics</h2>
                </div>

                <div className="card border-0 shadow-sm mb-5">
                  <div className="card-body p-0">
                    <div className="row g-4 p-4">
                      {healthMetrics.length > 0 ? (
                        healthMetrics.map((metric) => (
                          <div key={metric.id} className="col-md-4">
                            <div className="card border-0 bg-light h-100">
                              <div className="card-body text-center p-4">
                                {/* Check if the metric is being edited */}
                                {editingMetricId === metric.id ? (
                                  <div className="py-2">
                                    <div className="mb-3">
                                      <label className="form-label small text-muted">
                                        Metric Type
                                      </label>
                                      <input
                                        type="text"
                                        name="type"
                                        value={updatedMetric.type}
                                        onChange={handleInputChange}
                                        className="form-control"
                                      />
                                    </div>
                                    <div className="mb-3">
                                      <label className="form-label small text-muted">
                                        Value
                                      </label>
                                      <input
                                        type="number"
                                        name="value"
                                        value={updatedMetric.value}
                                        onChange={handleInputChange}
                                        className="form-control"
                                      />
                                    </div>
                                    <div className="mb-3">
                                      <label className="form-label small text-muted">
                                        Unit
                                      </label>
                                      <input
                                        type="text"
                                        name="unit"
                                        value={updatedMetric.unit}
                                        onChange={handleInputChange}
                                        className="form-control"
                                      />
                                    </div>
                                    <div className="d-flex justify-content-center gap-2 mt-4">
                                      <button
                                        onClick={handleSaveEdit}
                                        className="btn btn-success px-4"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingMetricId(null)}
                                        className="btn btn-outline-secondary px-3"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="bg-success bg-opacity-10 p-3 rounded-circle d-inline-flex mb-3">
                                      <Activity
                                        className="text-success"
                                        size={24}
                                      />
                                    </div>
                                    <h6 className="text-muted mb-2">
                                      {metric.type}
                                    </h6>
                                    <h3 className="fw-bold mb-2">
                                      {metric.value}{" "}
                                      <small className="fs-6 text-muted">
                                        {metric.unit}
                                      </small>
                                    </h3>
                                    <p className="text-muted small mb-4">
                                      Last updated:{" "}
                                      {new Date(
                                        metric.recorded_date
                                      ).toLocaleDateString()}
                                    </p>
                                    <div className="d-flex justify-content-center gap-2">
                                      <button
                                        className="btn btn-sm btn-outline-success px-3"
                                        onClick={() => handleEditClick(metric)}
                                      >
                                        <span className="d-flex align-items-center">
                                          Edit
                                        </span>
                                      </button>
                                      <button
                                        className="btn btn-sm btn-outline-danger px-3"
                                        onClick={() => handleDelete(metric.id)}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-12 py-4 text-center">
                          <div className="bg-light rounded p-4">
                            <p className="text-muted mb-0">
                              No health metrics available. Add your first
                              reading to start tracking your health.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Form for adding a new metric */}
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-success bg-opacity-10 border-0 py-3">
                    <h4 className="h5 fw-bold mb-0">Add New Reading</h4>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label className="form-label">Metric Type</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g., Blood Pressure, Blood Sugar"
                          value={newReading.type}
                          onChange={(e) =>
                            setNewReading({
                              ...newReading,
                              type: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">Value</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="e.g., 120"
                          value={newReading.value}
                          onChange={(e) =>
                            setNewReading({
                              ...newReading,
                              value: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">Unit</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g., mmHg, mg/dL"
                          value={newReading.unit}
                          onChange={(e) =>
                            setNewReading({
                              ...newReading,
                              unit: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="mt-4 text-end">
                      <button
                        className="btn btn-success px-4 rounded-pill"
                        onClick={addNewReading}
                      >
                        Save Reading
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Medical Records Tab */}
            {/* {activeTab === "records" && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 mb-0">Medical Records</h2>
                  <button className="btn btn-success">
                    <FileText size={16} className="me-2" />
                    Upload New Record
                  </button>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white py-3">
                    <ul className="nav nav-tabs card-header-tabs">
                      <li className="nav-item">
                        <a className="nav-link active" href="#">
                          All Records
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Lab Reports
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Imaging
                        </a>
                      </li>
                      <li className="nav-item">
                        <a className="nav-link" href="#">
                          Prescriptions
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th scope="col">Name</th>
                            <th scope="col">Date</th>
                            <th scope="col">Type</th>
                            <th scope="col">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentReports.map((report) => (
                            <tr key={report.id}>
                              <td>{report.name}</td>
                              <td>{formatDate(report.date)}</td>
                              <td>{report.type}</td>
                              <td>
                                <div className="btn-group">
                                  <button className="btn btn-sm btn-outline-primary">
                                    View
                                  </button>
                                  <button className="btn btn-sm btn-outline-secondary ms-2">
                                    Download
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
            )} */}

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

export default PatientDashboard;
