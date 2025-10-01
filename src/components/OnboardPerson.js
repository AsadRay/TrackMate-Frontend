import React, { useState, useEffect } from "react";
import { onboardPerson, getFieldConfigurations } from "../api";
import "../frontend/OnboardPerson.css";

export default function OnboardPerson({ onOnboard }) {
  const [dynamicFields, setDynamicFields] = useState([]);
  const [formData, setFormData] = useState({ name: "" });
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingFields, setLoadingFields] = useState(true);

  useEffect(() => {
    fetchFields();
  }, []);

  async function fetchFields() {
    setLoadingFields(true);
    try {
      const fields = await getFieldConfigurations();
      setDynamicFields(fields);
      
      // Initialize form data with empty values for all fields
      const initialData = { name: "" };
      fields.forEach(field => {
        initialData[field.field_name] = "";
      });
      setFormData(initialData);
    } catch (error) {
      setMsg("Failed to load form fields");
    } finally {
      setLoadingFields(false);
    }
  }

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");
    setIsLoading(true);

    try {
      const res = await onboardPerson(formData);
      if (res.success || res.id) {
        setMsg("Person onboarded successfully!");
        
        // Reset form
        const resetData = { name: "" };
        dynamicFields.forEach(field => {
          resetData[field.field_name] = "";
        });
        setFormData(resetData);
        
        onOnboard && onOnboard();
      } else {
        setMsg(res.msg || "Error onboarding person");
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

  if (loadingFields) {
    return (
      <div className="onboard-person-form">
        <div style={{ textAlign: "center", padding: "20px", color: "#7f8c8d" }}>
          Loading form fields...
        </div>
      </div>
    );
  }

  return (
    <div className="onboard-person-form">
      <h3 className="form-title">Onboard New Person</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          {/* Name field is always first and required */}
          <div className="form-group">
            <label className="form-label">
              Name <span className="required-star">*</span>
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter name"
              required
              className="form-input"
              disabled={isLoading}
            />
          </div>

          {/* Dynamic fields from admin configuration */}
          {dynamicFields.map(field => (
            <div key={field.id} className="form-group">
              <label className="form-label">
                {field.field_label}
                {field.is_required && <span className="required-star">*</span>}
              </label>
              <input
                name={field.field_name}
                value={formData[field.field_name]}
                onChange={handleChange}
                placeholder={field.placeholder || `Enter ${field.field_label.toLowerCase()}`}
                type={field.field_type}
                required={field.is_required}
                className="form-input"
                disabled={isLoading}
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="submit-button"
          disabled={isLoading}
        >
          {isLoading ? "Onboarding..." : "Onboard Person"}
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