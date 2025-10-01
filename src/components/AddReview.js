import React, { useState, useEffect } from "react";
import { addReview } from "../api";
import "../frontend/AddReview & UploadPhoto.css";

export default function AddReview({ person_id, onAdded }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    console.log("hh")
    e.preventDefault();
    setMsg("");
    setIsLoading(true);

    try {
      const res = await addReview(person_id, text);
      if (res.msg === "Review added") {
        setText("");
        setMsg("Review added successfully!");
        onAdded && onAdded();
      } else {
        setMsg(res.msg || "Error adding review");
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
    <div className="add-review-container">
      <h4 className="form-title">Add Review</h4>
      <div >
        <div className="form-group">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your review here..."
            required
            className="form-input"
            rows="3"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          className="submit-button"
          disabled={isLoading}
          onClick={handleSubmit}
        >
          {isLoading ? "Adding..." : "Add Review"}
        </button>
      </div>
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