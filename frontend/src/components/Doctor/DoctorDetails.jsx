import React, { useEffect, useState } from "react";
import { useParams, useNavigate  } from "react-router-dom";
import axios from "axios";
import {
  Stethoscope,
  Mail,
  Phone,
  Award,
  Clock,
  Building,
  FileText,
  Calendar,
} from "lucide-react";

function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const handleConnect = () => {
    navigate("/PatientDashboard", {
      state: { activeTab: "messages" },
    });
    
  };

  useEffect(() => {
    setLoading(true);
    axios
      .get(`http://localhost:80/api/doctor/${id}`)
      .then((res) => {
        setDoctor(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching doctor:", err);
        setError("Failed to load doctor information");
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  if (!doctor) return null;

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-success bg-opacity-10 border-0 py-4">
            <div className="d-flex align-items-center">
              <div className="bg-success bg-opacity-25 rounded-circle p-3 me-4">
                <Stethoscope className="text-success" size={32} />
              </div>
              <div>
                <h1 className="h3 mb-1 fw-bold">{doctor.doctor_name}</h1>
                <p className="mb-0 text-muted">{doctor.specialization}</p>
              </div>
            </div>
          </div>

          <div className="card-body p-4 p-lg-5">
            <div className="row g-4">
              <div className="col-md-6">
                <div className="card h-100 border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Contact Information</h3>

                    <div className="d-flex align-items-center mb-3">
                      <Mail className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Email</p>
                        <p className="mb-0">{doctor.doctor_email}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <Phone className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Phone</p>
                        <p className="mb-0">{doctor.phone_no}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card h-100 border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Practice Information</h3>

                    <div className="d-flex align-items-center mb-3">
                      <Building className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Clinic</p>
                        <p className="mb-0">
                          {doctor.clinic_name || "Not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <Clock className="text-success me-3" size={20} />
                      <div>
                        <p className="small text-muted mb-0">Experience</p>
                        <p className="mb-0">{doctor.experience} years</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card border-0 bg-light">
                  <div className="card-body">
                    <h3 className="h5 mb-4 fw-bold">Credentials</h3>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <div className="d-flex align-items-center">
                          <FileText className="text-success me-3" size={20} />
                          <div>
                            <p className="small text-muted mb-0">
                              License Number
                            </p>
                            <p className="mb-0">{doctor.medical_license_no}</p>
                          </div>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <div className="d-flex align-items-center">
                          <Calendar className="text-success me-3" size={20} />
                          <div>
                            <p className="small text-muted mb-0">
                              Joined Vaidyavarta On
                            </p>
                            <p className="mb-0">
                              {new Date(doctor.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 d-flex justify-content-center">
            <button className="btn btn-success" onClick={handleConnect}>
      Connect
    </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorProfile;
