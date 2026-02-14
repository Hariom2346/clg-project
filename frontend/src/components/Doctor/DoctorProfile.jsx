import React, { useEffect, useState } from "react";
import axios from "axios";
import { Award, Mail, Phone, Shield, Calendar, Building, Edit3, Check } from "lucide-react";

const DoctorProfile = () => {
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    doctor_email: "",
    phone_no: "",
    specialization: "",
    experience: "",
    clinic_name: "",
  });

  useEffect(() => {
    const fetchDoctorProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await axios.get("http://localhost:80/api/doctor-profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setDoctor(res.data);
        setFormData({
          doctor_email: res.data.doctor_email || "",
          phone_no: res.data.phone_no || "",
          specialization: res.data.specialization || "",
          experience: res.data.experience || "",
          clinic_name: res.data.clinic_name || "",
        });
      } catch (err) {
        console.error("Error fetching doctor profile:", err);
        setError("Failed to fetch doctor data.");
      }
    };

    fetchDoctorProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const token = sessionStorage.getItem("token");
      await axios.put("http://localhost:80/api/doctor-profile", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setIsEditing(false);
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
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  if (!doctor) {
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
                <Award className="text-success" size={32} />
              </div>
              <div>
                <h1 className="h3 mb-1 fw-bold">Doctor Profile</h1>
                <p className="mb-0 text-muted">{formData.specialization || "Medical Professional"}</p>
              </div>
            </div>
            <button
              className="btn btn-outline-success"
              onClick={() => {
                if (isEditing) {
                  handleSave();
                } else {
                  setIsEditing(true);
                }
              }}
            >
              {isEditing ? (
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
                        {isEditing ? (
                          <input
                            type="email"
                            name="doctor_email"
                            className="form-control"
                            value={formData.doctor_email}
                            onChange={handleChange}
                          />
                        ) : (
                          <p className="mb-0">{formData.doctor_email}</p>
                        )}
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="d-flex align-items-center">
                      <Phone className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Phone</p>
                        {isEditing ? (
                          <input
                            type="text"
                            name="phone_no"
                            className="form-control"
                            value={formData.phone_no}
                            onChange={handleChange}
                          />
                        ) : (
                          <p className="mb-0">{formData.phone_no || "Not provided"}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Professional Info */}
              <div className="col-md-6">
                <div className="card h-100 border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Professional Information</h3>

                    {/* Specialization */}
                    <div className="d-flex align-items-center mb-3">
                      <Award className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Specialization</p>
                        {isEditing ? (
                          <input
                            type="text"
                            name="specialization"
                            className="form-control"
                            value={formData.specialization}
                            onChange={handleChange}
                          />
                        ) : (
                          <p className="mb-0">{formData.specialization || "Not specified"}</p>
                        )}
                      </div>
                    </div>

                    {/* Experience */}
                    <div className="d-flex align-items-center">
                      <Calendar className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Experience (years)</p>
                        {isEditing ? (
                          <input
                            type="number"
                            name="experience"
                            className="form-control"
                            value={formData.experience}
                            onChange={handleChange}
                          />
                        ) : (
                          <p className="mb-0">{formData.experience || "Not specified"}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clinic Info */}
              <div className="col-12">
                <div className="card border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Clinic Details</h3>
                    <div className="d-flex align-items-center">
                      <Building className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Clinic Name</p>
                        {isEditing ? (
                          <input
                            type="text"
                            name="clinic_name"
                            className="form-control"
                            value={formData.clinic_name}
                            onChange={handleChange}
                          />
                        ) : (
                          <p className="mb-0">{formData.clinic_name || "Not specified"}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Role Info */}
              <div className="col-md-6">
                <div className="card h-100 border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Account Information</h3>

                    <div className="d-flex align-items-center mb-3">
                      <Shield className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Role</p>
                        <p className="mb-0">{doctor.role}</p>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;