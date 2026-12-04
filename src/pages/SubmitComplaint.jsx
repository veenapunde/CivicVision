import React, { useEffect, useRef, useState } from "react";

import {
  Mic,
  Image as ImageIcon,
  MapPin,
  Upload,
  Sparkles,
  PenLine,
  CheckCircle2
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

export default function SubmitComplaint() {
  const navigate = useNavigate();

  // ============================================================
  // REPORTING MODE
  // ============================================================
  const [mode, setMode] = useState("manual");

  // ============================================================
  // COMPLAINT FORM
  // ============================================================
  const [form, setForm] = useState({
    category: "",
    title: "",
    description: "",
    location: "",
    latitude: null,
    longitude: null
  });

  // ============================================================
  // SUBMISSION STATES
  // ============================================================
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ============================================================
  // DUPLICATE / AI RESULT
  // ============================================================
  const [duplicateInfo, setDuplicateInfo] = useState(null);
  const [aiResult, setAiResult] = useState(null);

  // ============================================================
  // VOICE TO TEXT
  // ============================================================
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef(null);

  // ============================================================
  // IMAGE ANALYSIS
  // ============================================================
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageAnalysis, setImageAnalysis] = useState(null);
  const [imageAnalyzing, setImageAnalyzing] = useState(false);
  const [imageError, setImageError] = useState("");

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  // ============================================================
  // SPEECH RECOGNITION SETUP
  // ============================================================
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onstart = () => {
      console.log("🎤 Voice recording started");
      setIsListening(true);
      setVoiceError("");
    };

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        }
      }

      if (finalTranscript.trim()) {
        setForm((prev) => ({
          ...prev,
          description:
            prev.description.trim() +
            (prev.description.trim() ? " " : "") +
            finalTranscript.trim()
        }));
      }
    };

    recognition.onerror = (event) => {
      console.error("🎤 Speech recognition error:", event.error);

      if (event.error === "not-allowed") {
        setVoiceError(
          "Microphone permission was denied. Please allow microphone access."
        );
      } else if (event.error === "no-speech") {
        setVoiceError("No speech detected. Please try speaking again.");
      } else {
        setVoiceError(`Voice recognition error: ${event.error}`);
      }

      setIsListening(false);
    };

    recognition.onend = () => {
      console.log("🎤 Voice recording stopped");
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (error) {
        // Recognition may already be stopped.
      }
      recognitionRef.current = null;
    };
  }, []);

  const startVoiceRecording = () => {
    if (!voiceSupported) {
      setVoiceError(
        "Voice-to-text is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    setVoiceError("");

    try {
      recognitionRef.current?.start();
    } catch (error) {
      console.log("Recognition is already running.");
    }
  };

  const stopVoiceRecording = () => {
    try {
      recognitionRef.current?.stop();
    } catch (error) {
      console.error(error);
    }

    setIsListening(false);
  };

  // ============================================================
  // IMAGE ANALYSIS
  // ============================================================
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    setImageError("");
    setImageAnalysis(null);

    if (!file) {
      setSelectedImage(null);
      setImagePreview("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setSelectedImage(null);
      setImagePreview("");
      setImageError("Only JPG, PNG and WEBP images are supported.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedImage(null);
      setImagePreview("");
      setImageError("Image size must be less than 10MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const analyzeSelectedImage = async () => {
    if (!selectedImage) {
      setImageError("Please select an image first.");
      return;
    }

    try {
      setImageAnalyzing(true);
      setImageError("");
      setImageAnalysis(null);

      const formData = new FormData();
      formData.append("file", selectedImage);

      const response = await fetch(
        "http://127.0.0.1:8000/image-analysis/",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Image analysis failed. Please try again."
        );
      }

      console.log("Image analysis result:", data);
      setImageAnalysis(data);
    } catch (error) {
      console.error("Image analysis error:", error);
      setImageError(
        error.message ||
          "Unable to analyze image. Please make sure the CivicVision backend is running."
      );
    } finally {
      setImageAnalyzing(false);
    }
  };

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ============================================================
  // GET CURRENT LOCATION
  // ============================================================
  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(
          new Error("Geolocation is not supported by this browser.")
        );
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;

          console.log("📍 Current Location:", {
            latitude,
            longitude
          });

          resolve({
            latitude,
            longitude
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  };

  // ============================================================
  // SUBMIT COMPLAINT
  // ============================================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.category ||
      !form.title ||
      !form.description ||
      !form.location
    ) {
      alert("Please fill all complaint details.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitted(false);
      setDuplicateInfo(null);
      setAiResult(null);

      let latitude = form.latitude;
      let longitude = form.longitude;

      try {
        const position = await getCurrentLocation();

        latitude = position.latitude;
        longitude = position.longitude;

        setForm((prev) => ({
          ...prev,
          latitude,
          longitude
        }));
      } catch (locationError) {
        console.warn(
          "Location permission not available:",
          locationError.message
        );
      }

      const response = await fetch(
        "http://127.0.0.1:8000/complaints/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${
              localStorage.getItem("civicvision_token") ||
              localStorage.getItem("token") ||
              ""
            }`
          },
          body: JSON.stringify({
            category: form.category,
            title: form.title,
            description: form.description,
            location: form.location,
            latitude,
            longitude,

            // Send Image Analysis result to the AI Orchestrator
            image_analysis: imageAnalysis
              ? {
                  detected_issue:
                    imageAnalysis.detected_issue || null,
                  confidence:
                    imageAnalysis.confidence ?? null,
                  recommendation:
                    imageAnalysis.recommendation || null,
                  filename:
                    imageAnalysis.filename || null
                }
              : null
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail || "Failed to submit complaint"
        );
      }

      const data = await response.json();

      console.log("Complaint successfully created:", data);

      setAiResult(data);

      if (data.duplicate_detection) {
        setDuplicateInfo(data.duplicate_detection);
      }

      setSubmitted(true);

      if (data.duplicate_detection?.is_duplicate) {
        alert(
          `Complaint submitted successfully!\n\n` +
            `Complaint ID: ${data.complaint_id}\n\n` +
            `⚠️ Similar complaint detected!\n` +
            `Existing Complaint: ${data.duplicate_detection.existing_complaint_id}\n` +
            `Similarity: ${data.duplicate_detection.similarity}%`
        );
      } else {
        alert(
          `Complaint submitted successfully!\n\n` +
            `Complaint ID: ${data.complaint_id}`
        );
      }
    } catch (error) {
      console.error("Complaint submission error:", error);

      alert(
        `Unable to submit complaint.\n\n${
          error.message ||
          "Please make sure the CivicVision backend is running."
        }`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Submit New Complaint</h1>
          <p>
            Report a civic issue and let CivicVision route it automatically.
          </p>
        </div>
      </div>

      {submitted && (
        <div className="success-banner">
          <CheckCircle2 size={18} />
          Complaint submitted successfully. AI processing pipeline has
          started.
        </div>
      )}

      {submitted && aiResult && (
        <div className="panel" style={{ marginBottom: "20px" }}>
          <div className="ai-title">
            <Sparkles size={20} />
            CivicVision AI Analysis
          </div>

          <div className="recommendation">
            <p>
              <strong>Complaint ID:</strong>{" "}
              {aiResult.complaint_id}
            </p>

            <p>
              <strong>Priority:</strong>{" "}
              {aiResult.priority || "Pending"}
            </p>

            <p>
              <strong>Risk Score:</strong>{" "}
              {aiResult.priority_score ?? 0}/10
            </p>

            <p>
              <strong>Department:</strong>{" "}
              {aiResult.department || "Pending AI Classification"}
            </p>

            {aiResult.latitude !== null &&
              aiResult.latitude !== undefined && (
                <p>
                  <strong>Latitude:</strong> {aiResult.latitude}
                </p>
              )}

            {aiResult.longitude !== null &&
              aiResult.longitude !== undefined && (
                <p>
                  <strong>Longitude:</strong> {aiResult.longitude}
                </p>
              )}

            {imageAnalysis?.detected_issue && (
              <>
                <p>
                  <strong>Image Detected Issue:</strong>{" "}
                  {imageAnalysis.detected_issue}
                </p>

                <p>
                  <strong>Image AI Confidence:</strong>{" "}
                  {imageAnalysis.confidence !== undefined &&
                  imageAnalysis.confidence !== null
                    ? `${imageAnalysis.confidence}%`
                    : "Not available"}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {duplicateInfo?.is_duplicate && (
        <div className="panel" style={{ marginBottom: "20px" }}>
          <div className="ai-title">
            <Sparkles size={20} />
            Duplicate Complaint Detected
          </div>

          <div className="recommendation">
            <p>
              ⚠️ A similar complaint already exists in CivicVision.
            </p>

            <p>
              <strong>Existing Complaint ID:</strong>{" "}
              {duplicateInfo.existing_complaint_id}
            </p>

            <p>
              <strong>Similarity:</strong>{" "}
              {duplicateInfo.similarity}%
            </p>

            <button
              type="button"
              className="small-button"
              onClick={() =>
                navigate(
                  `/citizen/complaints/${duplicateInfo.existing_complaint_id}`
                )
              }
            >
              View Existing Complaint
            </button>
          </div>
        </div>
      )}

      <section className="panel report-mode-panel">
        <div className="panel-title">
          <div>
            <h3>How would you like to report the issue?</h3>
            <span>Choose one reporting method</span>
          </div>
        </div>

        <div className="report-mode-grid">
          <button
            type="button"
            className={`report-mode ${
              mode === "manual" ? "selected" : ""
            }`}
            onClick={() => setMode("manual")}
          >
            <div className="report-mode-icon">
              <PenLine size={22} />
            </div>

            <div>
              <strong>Manual Complaint</strong>
              <span>Type your complaint details</span>
            </div>

            {mode === "manual" && (
              <CheckCircle2 className="mode-check" size={19} />
            )}
          </button>

          <button
            type="button"
            className={`report-mode ${
              mode === "voice" ? "selected" : ""
            }`}
            onClick={() => setMode("voice")}
          >
            <div className="report-mode-icon">
              <Mic size={22} />
            </div>

            <div>
              <strong>Voice Complaint</strong>
              <span>Describe the issue using your voice</span>
            </div>

            {mode === "voice" && (
              <CheckCircle2 className="mode-check" size={19} />
            )}
          </button>

          <button
            type="button"
            className={`report-mode ${
              mode === "image" ? "selected" : ""
            }`}
            onClick={() => setMode("image")}
          >
            <div className="report-mode-icon">
              <ImageIcon size={22} />
            </div>

            <div>
              <strong>Image Complaint</strong>
              <span>Upload a photo of the issue</span>
            </div>

            {mode === "image" && (
              <CheckCircle2 className="mode-check" size={19} />
            )}
          </button>
        </div>
      </section>

      <div className="two-column">
        <form
          className="panel form-panel"
          onSubmit={handleSubmit}
        >
          <div className="form-section-title">
            <PenLine size={18} />

            <div>
              <h3>
                {mode === "manual"
                  ? "Manual Complaint"
                  : mode === "voice"
                  ? "Voice Complaint"
                  : "Image Complaint"}
              </h3>

              <p>
                {mode === "manual"
                  ? "Enter the complaint details below."
                  : mode === "voice"
                  ? "Speak your complaint and it will be converted into text."
                  : "Upload an image and provide supporting details."}
              </p>
            </div>
          </div>

          <label>Complaint Type</label>

          <select
            value={form.category}
            onChange={(e) =>
              update("category", e.target.value)
            }
          >
            <option value="">Select category</option>
            <option>Road & Footpath</option>
            <option>Water Supply</option>
            <option>Sewage</option>
            <option>Garbage & Waste</option>
            <option>Street Light</option>
            <option>Electricity</option>
            <option>Public Safety</option>
            <option>Other</option>
          </select>

          <label>Complaint Title</label>

          <input
            value={form.title}
            onChange={(e) =>
              update("title", e.target.value)
            }
            placeholder="Example: Large pothole near main road"
          />

          <label>Detailed Description</label>

          <textarea
            rows="5"
            value={form.description}
            onChange={(e) =>
              update("description", e.target.value)
            }
            placeholder="Explain the issue in detail..."
          />

          <label>Complaint Location</label>

          <div className="input-icon">
            <MapPin size={18} />

            <input
              value={form.location}
              onChange={(e) =>
                update("location", e.target.value)
              }
              placeholder="Enter exact location"
            />
          </div>

          {form.latitude !== null &&
            form.longitude !== null && (
              <div
                style={{
                  marginTop: "8px",
                  padding: "10px",
                  borderRadius: "8px",
                  background: "#f5f3ff",
                  fontSize: "13px"
                }}
              >
                📍 Coordinates:{" "}
                {Number(form.latitude).toFixed(6)},{" "}
                {Number(form.longitude).toFixed(6)}
              </div>
            )}

          {/* ======================================================
              VOICE TO TEXT
          ====================================================== */}
          {mode === "voice" && (
            <div
              className="voice-box"
              style={{
                marginTop: "18px",
                textAlign: "center"
              }}
            >
              <Mic
                size={35}
                style={{
                  color: isListening ? "#dc2626" : "#6d28d9",
                  animation: isListening
                    ? "civicvisionPulse 1.2s infinite"
                    : "none"
                }}
              />

              <h3>Voice Complaint</h3>

              <p>
                Speak your complaint and CivicVision will
                automatically convert your speech into text.
              </p>

              {!voiceSupported && (
                <div
                  style={{
                    background: "#fee4e2",
                    color: "#b42318",
                    padding: "12px",
                    borderRadius: "8px",
                    marginBottom: "12px"
                  }}
                >
                  Voice-to-text is not supported in this browser.
                  Please use Google Chrome.
                </div>
              )}

              {voiceError && (
                <div
                  style={{
                    background: "#fee4e2",
                    color: "#b42318",
                    padding: "12px",
                    borderRadius: "8px",
                    marginBottom: "12px"
                  }}
                >
                  ⚠️ {voiceError}
                </div>
              )}

              {isListening && (
                <div
                  style={{
                    color: "#dc2626",
                    fontWeight: "600",
                    marginBottom: "12px"
                  }}
                >
                  🔴 Listening... Speak now
                </div>
              )}

              {!isListening ? (
                <button
                  type="button"
                  className="primary-button"
                  onClick={startVoiceRecording}
                  disabled={!voiceSupported}
                >
                  <Mic size={17} />
                  Start Recording
                </button>
              ) : (
                <button
                  type="button"
                  className="primary-button"
                  onClick={stopVoiceRecording}
                  style={{
                    background: "#dc2626"
                  }}
                >
                  <Mic size={17} />
                  Stop Recording
                </button>
              )}

              <style>{`
                @keyframes civicvisionPulse {
                  0% { transform: scale(1); opacity: 1; }
                  50% { transform: scale(1.12); opacity: 0.65; }
                  100% { transform: scale(1); opacity: 1; }
                }
              `}</style>
            </div>
          )}

          <label>Upload Evidence</label>

          <div className="upload-box">
            <Upload size={28} />

            <strong>Upload an image of the civic issue</strong>

            <span>JPG, PNG or WEBP up to 10MB</span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
            />
          </div>

          {mode === "image" && imagePreview && (
            <div
              style={{
                marginTop: "16px",
                padding: "14px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                background: "#fafafa"
              }}
            >
              <strong style={{ display: "block", marginBottom: "10px" }}>
                Image Preview
              </strong>

              <img
                src={imagePreview}
                alt="Selected civic issue"
                style={{
                  width: "100%",
                  maxHeight: "280px",
                  objectFit: "contain",
                  borderRadius: "8px",
                  background: "#f3f4f6"
                }}
              />

              <p style={{ margin: "10px 0", fontSize: "13px" }}>
                <strong>File:</strong> {selectedImage?.name}
              </p>

              <button
                type="button"
                className="primary-button"
                onClick={analyzeSelectedImage}
                disabled={imageAnalyzing}
              >
                <Sparkles size={17} />
                {imageAnalyzing ? "Analyzing Image..." : "Analyze Image"}
              </button>
            </div>
          )}

          {imageError && (
            <div
              style={{
                marginTop: "12px",
                padding: "12px",
                borderRadius: "8px",
                background: "#fee4e2",
                color: "#b42318"
              }}
            >
              ⚠️ {imageError}
            </div>
          )}

          {imageAnalysis?.success && (
            <div
              style={{
                marginTop: "16px",
                padding: "14px",
                borderRadius: "10px",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0"
              }}
            >
              <div className="ai-title">
                <Sparkles size={18} />
                Image Analysis Result
              </div>

              <p><strong>File:</strong> {imageAnalysis.filename}</p>
              <p>
                <strong>Format:</strong>{" "}
                {imageAnalysis.image_analysis?.format || "Unknown"}
              </p>
              <p>
                <strong>Resolution:</strong>{" "}
                {imageAnalysis.image_analysis?.width} ×{" "}
                {imageAnalysis.image_analysis?.height}
              </p>
              <p>
                <strong>File Size:</strong>{" "}
                {imageAnalysis.image_analysis?.file_size_kb} KB
              </p>
              <p>
                <strong>Quality:</strong>{" "}
                {imageAnalysis.image_analysis?.quality || "Unknown"}
              </p>
              <p>
                <strong>Result:</strong>{" "}
                {imageAnalysis.image_analysis?.message ||
                  imageAnalysis.recommendation}
              </p>
              <p>
                <strong>Detected Issue:</strong>{" "}
                {imageAnalysis.detected_issue}
              </p>

              <p>
                <strong>AI Confidence:</strong>{" "}
                {imageAnalysis.confidence !== undefined &&
                imageAnalysis.confidence !== null
                  ? `${imageAnalysis.confidence}%`
                  : "Not available"}
              </p>
            </div>
          )}

          <button
            type="submit"
            className="primary-button large"
            disabled={submitting}
          >
            <Sparkles size={18} />

            {submitting
              ? "Submitting Complaint..."
              : "Submit Complaint & Start AI Analysis"}
          </button>
        </form>

        <aside className="panel ai-preview">
          <div className="ai-title">
            <Sparkles size={20} />
            CivicVision AI
          </div>

          <p>
            After submission, your complaint will be processed
            through the intelligent grievance pipeline.
          </p>

          <div className="ai-steps">
            <div>
              <b>1</b>
              Understand complaint
            </div>

            <div>
              <b>2</b>
              Classify issue
            </div>

            <div>
              <b>3</b>
              Calculate risk score
            </div>

            <div>
              <b>4</b>
              Detect duplicate
            </div>

            <div>
              <b>5</b>
              Route department
            </div>

            <div>
              <b>6</b>
              Recommend SOP
            </div>

            <div>
              <b>7</b>
              Start SLA monitoring
            </div>
          </div>

          <div className="ai-note">
            <strong>🤖 AI Processing</strong>

            <p>
              Your complaint will automatically receive a category,
              priority score, responsible department and
              recommended action.
            </p>
          </div>
        </aside>
      </div>
    </Layout>
  );
}
