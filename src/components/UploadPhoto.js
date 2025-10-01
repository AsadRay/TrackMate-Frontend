import React, { useState, useEffect } from "react";
import { uploadPhoto } from "../api";
import "../frontend/AddReview & UploadPhoto.css";

export default function UploadPhoto({ person_id, onUploaded }) {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleUpload(e) {
    e.preventDefault();
    setMsg("");

    if (!file) {
      setMsg("Please select a photo");
      return;
    }

    setIsLoading(true);

    try {
      const res = await uploadPhoto(person_id, file);
      if (res.url) {
        setFile(null);
        setMsg("Photo uploaded successfully!");
        // Reset file input
        e.target.reset();
        onUploaded && onUploaded();
      } else {
        setMsg(res.msg || "Error uploading photo");
      }
    } catch (error) {
      setMsg("An error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  // Auto-clear message after 3 seconds
  useEffect(() => {
    if (msg) {
      const timer = setTimeout(() => {
        setMsg("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [msg]);

  return (
    <div className="upload-photo-container">
      <h4 className="form-title">Upload Photo</h4>
      <form onSubmit={handleUpload}>
        <div className="form-group">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            required
            className="file-input"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          className="submit-button"
          disabled={isLoading}
        >
          {isLoading ? "Uploading..." : "Upload Photo"}
        </button>
      </form>
      {msg && (
        <div
          className={`form-message ${
            msg.includes("success") ? "success" : "error"
          }`}
        >
          {msg}
        </div>
      )}
    </div>
  );
}