
import io
import threading
import requests
import time
import wave
import torch
import joblib
import numpy as np
import pyaudio
import cv2
import speech_recognition as sr
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from pydantic import BaseModel
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi import Request 
from fastapi import UploadFile, File
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
# Load Image Model & Processor
image_processor = AutoImageProcessor.from_pretrained("shreyasguha/22class_skindiseases_57acc")
image_model = AutoModelForImageClassification.from_pretrained("shreyasguha/22class_skindiseases_57acc")
image_model.to(device)
# Skin Disease Labels
disease_labels = {
    0: "Acne",
    1: "Eczema",
    2: "Psoriasis",
    3: "Melanoma",
    4: "Basal Cell Carcinoma",
    5: "Squamous Cell Carcinoma",
    6: "Actinic Keratosis",
    7: "Vitiligo",
    8: "Lupus",
    9: "Tinea",
    10: "Urticaria",
    11: "Rosacea",
    12: "Scabies",
    13: "Cellulitis",
    14: "Impetigo",
    15: "Molluscum Contagiosum",
    16: "Herpes Simplex",
    17: "Warts",
    18: "Melasma",
    19: "Lichen Planus",
    20: "Alopecia Areata",
    21: "Dermatitis"
}

# Initialize FastAPI
app = FastAPI(
    title="Disease Prediction API",
    description="Predicts disease based on symptoms using BioBERT",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow frontend access (replace with specific origins in production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Load Model & Label Encoder
model_path = "biobert_disease_model"
tokenizer = AutoTokenizer.from_pretrained(model_path)
model = AutoModelForSequenceClassification.from_pretrained(model_path)
label_encoder = joblib.load("label_encoder.joblib")
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
model.eval()
# FastAPI Input Schema
class SymptomRequest(BaseModel):
    symptoms_text: str
@app.get("/")
def home():
    return {"message": "Welcome to Disease Prediction API 🚑"}
@app.post("/predict-image")
async def predict_image(file: UploadFile = File(...)):
    if not file.filename.lower().endswith((".png", ".jpg", ".jpeg")):
        return JSONResponse(content={"error": "Only PNG/JPG/JPEG files allowed"}, status_code=400)
    try:
        # Read and convert image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        # Preprocess image
        inputs = image_processor(images=image, return_tensors="pt").to(device)
        # Make prediction
        with torch.no_grad():
            outputs = image_model(**inputs)
            predicted_idx = torch.argmax(outputs.logits, dim=-1).item()
            predicted_disease = disease_labels.get(predicted_idx, "Unknown Disease")
        return {"prediction": predicted_disease}
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@app.post("/predict")
def predict_disease(input_data: SymptomRequest):
    symptoms_text = input_data.symptoms_text
    # Preprocess and tokenize
    inputs = tokenizer(symptoms_text, return_tensors="pt", truncation=True, padding=True, max_length=128)
    inputs = {k: v.to(device) for k, v in inputs.items()}
    # Prediction
    with torch.no_grad():
        outputs = model(**inputs)
        probabilities = torch.softmax(outputs.logits, dim=-1)[0]
        predicted_idx = torch.argmax(probabilities).item()
        confidence = float(probabilities[predicted_idx]) * 100
    predicted_disease = label_encoder.inverse_transform([predicted_idx])[0]
    return {
        "predicted_disease": predicted_disease,
        "confidence": f"{confidence:.2f} %"
    }
# Function to handle live video feed with audio recording
def record_audio(output_audio_path, record_time):
    """Record audio from the microphone."""
    chunk = 1024
    sample_format = pyaudio.paInt16
    channels = 1
    rate = 16000
    p = pyaudio.PyAudio()
    stream = p.open(format=sample_format, channels=channels, rate=rate, input=True, frames_per_buffer=chunk)
    frames = []
    for _ in range(0, int(rate / chunk * record_time)):
        data = stream.read(chunk)
        frames.append(data)
    stream.stop_stream()
    stream.close()
    p.terminate()
    # Save recorded audio to a file
    with wave.open(output_audio_path, 'wb') as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(p.get_sample_size(sample_format))
        wf.setframerate(rate)
        wf.writeframes(b''.join(frames))
# Function to transcribe audio to text
def audio_to_text(audio_path):
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(audio_path) as source:
            audio = recognizer.record(source)
        text = recognizer.recognize_google(audio)
        print("Extracted Words:", text)
        return text
    except sr.UnknownValueError:
        return "Could not understand the audio."
    except sr.RequestError as e:
        return f"Could not request results from Google Speech Recognition service; {e}"
# FastAPI endpoint to start live video and audio processing
def predict_from_text(symptoms_text):
    inputs = tokenizer(symptoms_text, return_tensors="pt", truncation=True, padding=True, max_length=128)
    inputs = {k: v.to(device) for k, v in inputs.items()}
    with torch.no_grad():
        outputs = model(**inputs)
        probabilities = torch.softmax(outputs.logits, dim=-1)[0]
        predicted_idx = torch.argmax(probabilities).item()
    return label_encoder.inverse_transform([predicted_idx])[0]

@app.get("/start")
async def start_process(request: Request):
    audio_file_live = "live_audio.wav"
    record_time = 5  # Adjust this to the required audio recording duration
    # Record audio in the background
    threading.Thread(target=record_audio, args=(audio_file_live, record_time)).start()
    # Wait for audio to finish recording
    time.sleep(record_time + 1)  # Give a bit of time for recording to finish
    # Now process the audio to text
    text = audio_to_text(audio_file_live)
    # Extract token from headers
    token = request.headers.get("authorization")  # 'Bearer ...'
    if token:
        try:
            predicted_disease = predict_from_text(text)
            response = requests.post(
                "http://localhost:80/api/save-data",
                json={
                    "transcription": text,
                    "predicted_disease": predicted_disease,
                },
                headers={"Authorization": token}
            )
            print("Save data response:", response.status_code, response.text)
        except Exception as e:
            print("Error sending data to Node.js:", e)
            return JSONResponse(content={"error": f"Error sending data: {str(e)}"}, status_code=500)
    
    else:
        return JSONResponse(content={"error": "Authorization token is missing"}, status_code=400)
    return JSONResponse(content={
        "transcription": text,
        "predicted_disease": predicted_disease if token else None
    })


# Run FastAPI properly
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)
