import React, { useEffect, useState } from "react";
import axios from "axios";
import { User, Mail, Phone, Shield, Calendar, Edit3, Check } from "lucide-react";

const PatientProfile = () => {
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPatientProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");
        if (!token) {
          setError("No token found");
          return;
        }

        const res = await axios.get("http://localhost:80/api/patient-profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPatient(res.data);
        setEmail(res.data.patient_email);
        setPhone(res.data.phone_no || "");
      } catch (err) {
        console.error("Error fetching patient profile:", err);
        setError("Failed to fetch patient data.");
      }
    };

    fetchPatientProfile();
  }, []);

  const handleSave = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.put(
        "http://localhost:80/api/patient-profile",
        {
          patient_email: email,
          phone_no: phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPatient(res.data);
      setEditMode(false);
      setMessage("Profile updated successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Update failed", err);
      setMessage("Update failed. Please try again.");
    }
  };

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-success bg-opacity-10 border-0 py-4 d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <div className="bg-success bg-opacity-25 rounded-circle p-3 me-4">
                <User className="text-success" size={32} />
              </div>
              <div>
                <h1 className="h3 mb-1 fw-bold">Patient Profile</h1>
                <p className="mb-0 text-muted">{patient.patient_email}</p>
              </div>
            </div>
            <button
              className="btn btn-outline-success"
              onClick={() => {
                if (editMode) {
                  handleSave();
                } else {
                  setEditMode(true);
                }
              }}
            >
              {editMode ? (
                <>
                  <Check size={18} className="me-1" />
                  Save Changes
                </>
              ) : (
                <>
                  <Edit3 size={18} className="me-1" />
                  Edit
                </>
              )}
            </button>
          </div>

          <div className="card-body p-4 p-lg-5">
            {message && (
              <div className="alert alert-info">{message}</div>
            )}

            <div className="row g-4">
              {/* Contact Info */}
              <div className="col-md-6">
                <div className="card h-100 border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Contact Information</h3>

                    {/* Email */}
                    <div className="d-flex align-items-center mb-3">
                      <Mail className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Email</p>
                        {editMode ? (
                          <input
                            type="email"
                            className="form-control"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        ) : (
                          <p className="mb-0">{email}</p>
                        )}
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="d-flex align-items-center">
                      <Phone className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Phone</p>
                        {editMode ? (
                          <input
                            type="text"
                            className="form-control"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        ) : (
                          <p className="mb-0">{phone || "Not provided"}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Info */}
              <div className="col-md-6">
                <div className="card h-100 border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Account Information</h3>

                    <div className="d-flex align-items-center mb-3">
                      <Shield className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Role</p>
                        <p className="mb-0">{patient.role}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <Calendar className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Account Status</p>
                        <p className="mb-0">
                          <span className="badge bg-success bg-opacity-10 text-success px-2 py-1">
                            Active
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional: Address */}
              {patient.address && (
                <div className="col-12">
                  <div className="card border-0 bg-light">
                    <div className="card-body">
                      <h3 className="h5 mb-4 fw-bold">Additional Information</h3>
                      <div className="d-flex align-items-center">
                        <div>
                          <p className="small text-muted mb-0">Address</p>
                          <p className="mb-0">{patient.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
