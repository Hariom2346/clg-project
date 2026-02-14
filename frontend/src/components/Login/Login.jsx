import React, { useState } from "react";
import axios from "axios";
import { UserCheck } from "lucide-react";
import "./LoginPage.css";
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [isOtpSentForReset, setIsOtpSentForReset] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      if (!isOtpSent) {
        const response = await axios.post("http://localhost:80/api/login", { email, password });
        const { token, role } = response.data;
        sessionStorage.setItem("token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("email", email);

        const decodedToken = JSON.parse(atob(token.split(".")[1]));
        localStorage.setItem("userID", decodedToken.userID);

        setIsOtpSent(true);
      } else {
        const response = await axios.post("http://localhost:80/api/verify-otp", { otp });
        setMessage(response.data.message);

        const role = localStorage.getItem("role");
        if (role === 'patient') {
          window.location.href = '/PatientDashboard';
        } else {
          window.location.href = '/DoctorDashboard';
        }
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong!");
    }

    setIsLoading(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:80/api/forgot-password", { email });
      setMessage(response.data.message);
      setIsOtpSentForReset(true);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong!");
    }

    setIsLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:80/api/reset-password", {
        email,
        otp,
        newPassword,
      });
      setMessage(response.data.message);

      // Reset state
      setIsForgotPasswordMode(false);
      setIsOtpSentForReset(false);
      setOtp('');
      setNewPassword('');
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong!");
    }

    setIsLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-header text-center mb-4">
        <div className="login-icon mb-3">
          <UserCheck className="text-success" size={50} />
        </div>
        <h2 className="fw-bold">
          {isForgotPasswordMode ? "Reset Password" : "Login to Vaidyavarta"}
        </h2>
      </div>

      <form
        className="login-form"
        onSubmit={
          isForgotPasswordMode
            ? isOtpSentForReset
              ? handleResetPassword
              : handleForgotPassword
            : handleLoginSubmit
        }
      >
        <div className="input-group">
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isOtpSentForReset}
          />
        </div>

        {!isForgotPasswordMode && (
          <div className="input-group">
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        )}

        {(isOtpSent || isOtpSentForReset) && (
          <div className="input-group">
            <label htmlFor="otp">OTP:</label>
            <input
              id="otp"
              type="text"
              name="otp"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>
        )}

        {isForgotPasswordMode && isOtpSentForReset && (
          <div className="input-group">
            <label htmlFor="newPassword">New Password:</label>
            <input
              id="newPassword"
              type="password"
              name="newPassword"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
        )}

        <button
          className="btn btn-success w-100 py-3 rounded-pill"
          type="submit"
          disabled={isLoading}
        >
          {isLoading
            ? "Processing..."
            : isForgotPasswordMode
              ? isOtpSentForReset
                ? "Reset Password"
                : "Send OTP"
              : isOtpSent
                ? "Verify OTP"
                : "Log In"}
        </button>
      </form>

      {message && <p className="message mt-2">{message}</p>}

      <div className="footer-text text-center mt-3">
        {isForgotPasswordMode ? (
          <p>
            <span
              className="link-text"
              onClick={() => {
                setIsForgotPasswordMode(false);
                setIsOtpSentForReset(false);
                setOtp('');
                setNewPassword('');
              }}
            >
              Back to Login
            </span>
          </p>
        ) : (
          <>
            <p>
              Don't have an account?{" "}
              <a href="/#register" className="link-text">Register Here</a>
            </p>
            <p>
              <span
                className="link-text"
                onClick={() => {
                  setIsForgotPasswordMode(true);
                  setOtp('');
                  setPassword('');
                  setIsOtpSent(false);
                  setMessage('');
                }}
              >
                Forgot Password?
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default LoginPage;