import React, { useState } from "react";
import { Mic } from "lucide-react";
import { Link } from "react-router-dom";

function App() {
  const [transcription, setTranscription] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [manualInput, setManualInput] = useState("");

  const fetchDoctors = async (disease, token) => {
    try {
      const res = await fetch(
        `http://localhost:80/api/specialization/doctors?specialization=${disease}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setDoctors(res.ok ? data : []);
    } catch {
      setDoctors([]);
    }
  };

  const processSymptoms = async (text, token) => {
    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms_text: text }),
      });
      const data = await res.json();
      setPrediction(data);
      fetchDoctors(data.predicted_disease, token);
    } catch {
      setError("Prediction failed.");
    }
  };

  const startRecording = async () => {
    const token = sessionStorage.getItem("token");
    setIsRecording(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8000/start", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setTranscription(data.transcription);
      if (data.transcription && data.transcription !== "Could not understand the audio.") {
        processSymptoms(data.transcription, token);
      }
    } catch {
      setError("Recording failed.");
    } finally {
      setIsRecording(false);
    }
  };

  const handleManualSubmit = () => {
    const token = sessionStorage.getItem("token");
    if (manualInput.trim()) {
      setTranscription(manualInput);
      processSymptoms(manualInput, token);
    }
  };

  return (
    <div className="live-video min-vh-100 bg-light">
      <div className="container py-4">
        <header className="text-center mb-4">
          <h1 className="fw-bold">Medical Voice Transcription</h1>
          <p>Easily record symptoms and find the right specialist</p>
        </header>

        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card shadow border-0">
              <div className="card-body p-4 text-center">
                <div className="mb-4">
                  <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-block">
                    <Mic className="text-success" size={32} />
                  </div>
                  <h2 className="fw-bold text-success mt-3">Voice Recording</h2>
                  <p className="text-muted">Record and transcribe symptoms</p>
                </div>

                <button
                  onClick={startRecording}
                  disabled={isRecording}
                  className="btn btn-success btn-lg px-4 py-2 rounded-pill mb-3"
                >
                  <Mic size={20} />
                  {isRecording ? (
                    <>
                      <span className="spinner-border spinner-border-sm mx-2" role="status" />
                      Recording...
                    </>
                  ) : (
                    "Start Recording"
                  )}
                </button>

                <div className="mt-3">
                  <p className="fw-semibold">OR</p>
                  <input
                    type="text"
                    placeholder="Enter symptoms manually..."
                    className="form-control mb-2"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                  />
                  <button className="btn btn-outline-success" onClick={handleManualSubmit}>
                    Submit Symptoms
                  </button>
                </div>

                {transcription && (
                  <div className="bg-light rounded p-3 mt-4 text-start">
                    <h5 className="fw-bold">Transcription</h5>
                    <div className="bg-white p-3 rounded shadow-sm">{transcription}</div>
                  </div>
                )}

                {prediction && (
                  <div className="mt-4 text-start">
                    <h5 className="fw-bold">Disease Prediction</h5>
                    <div className="bg-white p-3 rounded shadow-sm">
                      <p><strong>Disease:</strong> {prediction.predicted_disease}</p>
                      <p><strong>Confidence:</strong> {prediction.confidence}</p>
                    </div>
                  </div>
                )}

                {error && <div className="alert alert-danger mt-3">{error}</div>}
              </div>
            </div>
          </div>
        </div>

        {doctors.length > 0 && (
          <div className="mt-5">
            <h3 className="text-center mb-4">Available Specialists</h3>
            <div className="row g-4">
              {doctors.map((doc, i) => (
                <div className="col-md-6 col-lg-4" key={i}>
                  <div className="card h-100 shadow-sm border-0">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center mb-3">
                        <div className="bg-success bg-opacity-10 rounded-circle p-3 me-3 text-success fw-bold">
                          {doc.doctor_name[0]}
                        </div>
                        <div>
                          <h5 className="fw-bold mb-1">{doc.doctor_name}</h5>
                          <p className="text-success mb-0">{doc.specialization}</p>
                        </div>
                      </div>
                      <p><strong>Clinic:</strong> {doc.clinic_name}</p>
                      <p>
                        <strong>Email:</strong>{" "}
                        <a href={`mailto:${doc.doctor_email}`}>{doc.doctor_email}</a>
                      </p>
                      <Link to={`/doctor/${doc.doctor_id}`} className="btn btn-outline-success w-100">
                        Check Profile
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {prediction && doctors.length === 0 && (
          <div className="alert alert-warning mt-4 d-flex align-items-start">
            <i className="bi bi-exclamation-triangle-fill me-2" />
            <div>
              <strong>No specialists found</strong>
              <p className="mb-0">
                We couldn't find any doctors for <strong>{prediction.predicted_disease}</strong>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
