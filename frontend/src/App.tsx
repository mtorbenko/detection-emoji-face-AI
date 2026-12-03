import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import "./App.css";

type Prediction = {
  emotion: string;
  confidence: number;
};

type Metrics = {
  accuracy: number[];
  val_accuracy: number[];
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5005";

const lastPercent = (values: number[]): string =>
  values.length ? `${(values[values.length - 1] * 100).toFixed(1)}%` : "—";

function App() {
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");

  const analyzeImage = useCallback(async (file: File) => {
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    setPrediction(null);
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setPrediction(data as Prediction);
      } else {
        setError(data.error ?? "Could not detect the emotion");
      }
    } catch (err) {
      console.error("Predict request failed:", err);
      setError("Could not connect to the server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const item = Array.from(items).find((i) => i.type.startsWith("image"));
      const file = item?.getAsFile();
      if (file) void analyzeImage(file);
    };

    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [analyzeImage]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void analyzeImage(file);
  };

  const handleUrlSubmit = async () => {
    if (!imageUrl) return;
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      await analyzeImage(new File([blob], "image.jpg", { type: blob.type }));
    } catch (err) {
      console.error("Image URL fetch failed:", err);
      setError("Could not load the image from this URL");
    }
  };

  const loadMetrics = async () => {
    setMetrics(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/metrics`);
      const data = await res.json();
      if (res.ok) {
        setMetrics(data as Metrics);
      } else {
        setError("Could not load model metrics");
      }
    } catch (err) {
      console.error("Metrics request failed:", err);
      setError("Could not connect to the server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Emotion Detection</h1>

      <div className="upload-section">
        <label className="upload-button" htmlFor="file-input">
          Upload file
          <input
            id="file-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
        </label>

        <div className="url-input-container">
          <input
            type="url"
            placeholder="Paste an image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="url-input"
          />
          <button onClick={handleUrlSubmit} className="url-button">
            Load
          </button>
        </div>

        <button onClick={loadMetrics} disabled={loading} className="metrics-button">
          Show model metrics
        </button>
      </div>

      <div className="paste-hint">You can also paste an image with Ctrl+V / Cmd+V</div>

      {loading && <div className="loader">Loading...</div>}
      {error && <div className="error">{error}</div>}

      <div className="results-container">
        {preview && (
          <div className="image-preview">
            <img src={preview} alt="Selected" />
          </div>
        )}

        {prediction && !error && (
          <div className="emotion-result">
            <h3>Detected emotion:</h3>
            <p className="emotion-text">
              {prediction.emotion} ({(prediction.confidence * 100).toFixed(1)}%)
            </p>
          </div>
        )}
      </div>

      {metrics && (
        <div className="metrics-container">
          <h3>Model metrics</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <h4>Training accuracy</h4>
              <p>{lastPercent(metrics.accuracy)}</p>
            </div>
            <div className="metric-card">
              <h4>Validation accuracy</h4>
              <p>{lastPercent(metrics.val_accuracy)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
