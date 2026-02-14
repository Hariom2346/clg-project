import React, { useState, useEffect } from "react"
import axios from "axios"
import { UserPlus } from "lucide-react"
import "./Psignin.css"
import { useNavigate } from 'react-router-dom'

function Psignin () {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    phone_no: "",
  })
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage("")
    setIsLoading(true)

    // Basic client-side validation
    if (!formData.email || !formData.password || !formData.phone_no) {
      setMessage("All fields are required.")
      setIsLoading(false)
      return
    }
    if (formData.password.length < 6) {
      setMessage("Password must be at least 6 characters.")
      setIsLoading(false)
      return
    }
    if (!/^[0-9]{10}$/.test(formData.phone_no)) {
      setMessage("Phone number must be exactly 10 digits.")
      setIsLoading(false)
      return
    }

    setTimeout(async () => {
      try {
        const response = await axios.post("http://localhost:80/api/patient-signup", formData)
        setMessage(response.data.message)
        setIsLoading(false)
        navigate('/login')
      } catch (error) {
        setMessage(error.response?.data?.message || "Something went wrong!")
        setIsLoading(false)
      }
    }, 1000)
  }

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
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"  // Email regex pattern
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
            minLength="6"  // Password min length validation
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
            pattern="[0-9]{10}"  // Phone number validation (10 digits)
          />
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

export default Psignin;
