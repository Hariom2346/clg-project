import React, { useState } from "react";
import axios from "axios";

const UploadPhoto = () => {
  const [file, setFile] = useState(null);
  const [previewURL, setPreviewURL] = useState(null);
  const [prediction, setPrediction] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreviewURL(URL.createObjectURL(selected));
      setPrediction(null); // Clear previous prediction
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://127.0.0.1:8000/predict-image", formData);
      setPrediction(res.data.prediction);
    } catch (err) {
      console.error("Prediction error:", err);
    }
  };

  return (
    <div className="live-video min-vh-100 bg-light">
      <div className="container py-4">
        <header className="text-center mb-4">
          <h1 className="fw-bold">Upload a Skin Disease Image</h1>
          <p>Get instant disease prediction from your photo</p>
        </header>

        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card shadow border-0">
              <div className="card-body p-4 text-center">
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange}
                      className="form-control mb-3" 
                    />
                  </div>
                  
                  <button 
                    type="submit" 
                    className="btn btn-success btn-lg px-4 py-2 rounded-pill mb-3"
                  >
                    Predict Disease
                  </button>
                </form>

                {prediction && (
                  <div className="mt-4 text-start">
                    <h5 className="fw-bold">Disease Prediction</h5>
                    <div className="bg-white p-3 rounded shadow-sm">
                      <p><strong>Prediction:</strong> {prediction}</p>
                    </div>
                  </div>
                )}

                {previewURL && (
                  <div className="bg-light rounded p-3 mt-4 text-start">
                    <h5 className="fw-bold">Uploaded Image</h5>
                    <div className="bg-white p-3 rounded shadow-sm">
                      <img 
                        src={previewURL} 
                        alt="Uploaded skin" 
                        className="img-fluid rounded"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPhoto;