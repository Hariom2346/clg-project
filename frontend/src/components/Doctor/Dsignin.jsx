import React, { useState, useEffect } from "react"
import axios from "axios"
import { UserPlus } from "lucide-react"
import { useNavigate } from 'react-router-dom'
import "./Dsignin.css"

function Dsignin ()  {

  useEffect(() => {
      window.scrollTo(0, 0)
    }, [])

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone_no: "",
    medical_license_no: "",
    specialization: "",
    experience: "",
    clinic_name: "",
    certification: null
  });
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const specializations = [
    'Cardiology', 'Dermatology', 'Endocrinology', 'Family Medicine', 'Gastroenterology',
    'General Surgery', 'Gynecology', 'Hematology', 'Internal Medicine', 'Nephrology', 
    'Neurology', 'Oncology', 'Ophthalmology', 'Orthopedics', 'Otolaryngology', 'Pediatrics',
    'Psychiatry', 'Pulmonology', 'Radiology', 'Urology'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, certification: e.target.files[0] });
  };

  const validateForm = () => {
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setMessage("Please enter a valid email address.");
      return false;
    }
    if (formData.password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return false;
    }
    if (!/^[0-9]{10}$/.test(formData.phone_no)) {
      setMessage("Phone number must be exactly 10 digits.");
      return false;
    }
    if (!formData.certification) {
      setMessage("Please upload your certification.");
      return false;
    }
    return true;
  };

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsLoading(true);

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    const submitData = new FormData();
    Object.keys(formData).forEach((key) => {
      submitData.append(key, formData[key]);
    });

    try {
      const response = await axios.post("http://localhost:80/api/doctor-signup", submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setMessage(response.data.message);
      setIsLoading(false);
      navigate('/login');
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong!");
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-header text-center mb-4">
        <div className="signup-icon mb-3">
          <UserPlus className="text-success" size={50} />
        </div>
        <h2 className="fw-bold">Sign Up to Vaidyavarta</h2>
      </div>
      <form className="signup-form" onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="name">Full Name:</label>
          <input
            id="name"
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
          />
        </div>

        <div className="input-group">
          <label htmlFor="password">Password:</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="6"
          />
        </div>

        <div className="input-group">
          <label htmlFor="phone_no">Phone Number:</label>
          <input
            id="phone_no"
            type="tel"
            name="phone_no"
            placeholder="Enter your phone number"
            value={formData.phone_no}
            onChange={handleChange}
            required
            maxLength="10"
            pattern="[0-9]{10}"
          />
        </div>

        <div className="input-group">
          <label htmlFor="medical_license_no">Medical License Number:</label>
          <input
            id="medical_license_no"
            type="text"
            name="medical_license_no"
            placeholder="Enter your license number"
            value={formData.medical_license_no}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="specialization">Specialization:</label>
          <select
            id="specialization"
            name="specialization"
            value={formData.specialization}
            onChange={handleChange}
            required
          >
            <option value="">Select Specialization</option>
            {specializations.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>

        <div className="input-group">
          <label htmlFor="experience">Years of Experience:</label>
          <input
            id="experience"
            type="number"
            name="experience"
            placeholder="Enter your years of experience"
            value={formData.experience}
            onChange={handleChange}
            required
            min="0"
          />
        </div>

        <div className="input-group">
          <label htmlFor="clinic_name">Clinic Name:</label>
          <input
            id="clinic_name"
            type="text"
            name="clinic_name"
            placeholder="Enter your clinic name"
            value={formData.clinic_name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="certification">Upload Certification:</label>
          <files className="text-success" size={50} />
          <input
            id="certification"
            type="file"
            name="certification"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
            required
          />
          <div className="form-text">Upload your medical certification (PDF only)</div>
        </div>

        <button className="btn btn-success w-100 py-3 rounded-pill" type="submit" disabled={isLoading}>
          {isLoading ? "Registering..." : "Sign Up"}
        </button>
      </form>

      {message && <p className="message">{message}</p>}

      <div className="footer-text text-center">
        <p>
          Already have an account?{" "}
          <a href="/login" className="link-text">Login here</a>
        </p>
      </div>
    </div>
  );
};

export default Dsignin;
