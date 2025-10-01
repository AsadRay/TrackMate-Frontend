import React, { useState, useEffect } from "react";
import { getFieldConfigurations, createFieldConfiguration, updateFieldConfiguration, deleteFieldConfiguration } from "../api";
import "../frontend/FieldManager.css";

export default function FieldManager({ onFieldsUpdated }) {
  const [fields, setFields] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [formData, setFormData] = useState({
    field_name: "",
    field_label: "",
    field_type: "text",
    placeholder: "",
    is_required: false,
    field_order: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchFields();
  }, []);

  async function fetchFields() {
    setLoading(true);
    try {
      const data = await getFieldConfigurations();
      setFields(data);
    } catch (error) {
      setMessage("Failed to load fields");
    } finally {
      setLoading(false);
    }
  }

  function handleInputChange(e) {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (editingField) {
        await updateFieldConfiguration(editingField.id, formData);
        setMessage("Field updated successfully!");
      } else {
        await createFieldConfiguration(formData);
        setMessage("Field created successfully!");
      }
      
      await fetchFields();
      resetForm();
      onFieldsUpdated && onFieldsUpdated();
    } catch (error) {
      setMessage("Operation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(field) {
    setEditingField(field);
    setFormData({
      field_name: field.field_name,
      field_label: field.field_label,
      field_type: field.field_type,
      placeholder: field.placeholder || "",
      is_required: field.is_required,
      field_order: field.field_order
    });
    setShowForm(true);
  }

  async function handleDelete(fieldId) {
    if (!window.confirm("Are you sure you want to delete this field?")) return;
    
    setLoading(true);
    try {
      await deleteFieldConfiguration(fieldId);
      setMessage("Field deleted successfully!");
      await fetchFields();
      onFieldsUpdated && onFieldsUpdated();
    } catch (error) {
      setMessage("Failed to delete field");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setFormData({
      field_name: "",
      field_label: "",
      field_type: "text",
      placeholder: "",
      is_required: false,
      field_order: 0
    });
    setEditingField(null);
    setShowForm(false);
  }

  const fieldTypes = [
    { value: "text", label: "Text" },
    { value: "number", label: "Number" },
    { value: "email", label: "Email" },
    { value: "tel", label: "Phone" },
    { value: "date", label: "Date" }
  ];

  return (
    <div className="field-manager">
      <div className="field-manager-header">
        <h2>Manage Onboarding Fields</h2>
        <button 
          className="add-field-btn"
          onClick={() => setShowForm(!showForm)}
          disabled={loading}
        >
          {showForm ? "Cancel" : "+ Add Field"}
        </button>
      </div>

      {message && (
        <div className={`message ${message.includes("success") ? "success" : "error"}`}>
          {message}
        </div>
      )}

      {showForm && (
        <div className="field-form-card">
          <h3>{editingField ? "Edit Field" : "Create New Field"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Field Name (used in database)</label>
                <input
                  type="text"
                  name="field_name"
                  value={formData.field_name}
                  onChange={handleInputChange}
                  placeholder="e.g., phone_number"
                  required
                  disabled={editingField !== null}
                  pattern="[a-z_]+"
                  title="Only lowercase letters and underscores"
                />
              </div>
              <div className="form-group">
                <label>Field Label (displayed to users)</label>
                <input
                  type="text"
                  name="field_label"
                  value={formData.field_label}
                  onChange={handleInputChange}
                  placeholder="e.g., Phone Number"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Field Type</label>
                <select
                  name="field_type"
                  value={formData.field_type}
                  onChange={handleInputChange}
                  required
                >
                  {fieldTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Field Order</label>
                <input
                  type="number"
                  name="field_order"
                  value={formData.field_order}
                  onChange={handleInputChange}
                  min="0"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Placeholder Text</label>
              <input
                type="text"
                name="placeholder"
                value={formData.placeholder}
                onChange={handleInputChange}
                placeholder="e.g., Enter your phone number"
              />
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="is_required"
                  checked={formData.is_required}
                  onChange={handleInputChange}
                />
                <span>Required field</span>
              </label>
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetForm} className="cancel-btn">
                Cancel
              </button>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Saving..." : editingField ? "Update Field" : "Create Field"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="fields-list">
        <h3>Current Fields (Name field is always required)</h3>
        {loading && fields.length === 0 ? (
          <div className="loading">Loading fields...</div>
        ) : fields.length === 0 ? (
          <div className="empty-state">
            <p>No custom fields configured yet.</p>
            <p>Click "Add Field" to create your first onboarding field.</p>
          </div>
        ) : (
          <div className="fields-grid">
            {fields.map(field => (
              <div key={field.id} className="field-card">
                <div className="field-header">
                  <h4>{field.field_label}</h4>
                  <span className={`field-badge ${field.is_required ? 'required' : 'optional'}`}>
                    {field.is_required ? "Required" : "Optional"}
                  </span>
                </div>
                <div className="field-details">
                  <p><strong>Name:</strong> {field.field_name}</p>
                  <p><strong>Type:</strong> {field.field_type}</p>
                  <p><strong>Order:</strong> {field.field_order}</p>
                  {field.placeholder && (
                    <p><strong>Placeholder:</strong> {field.placeholder}</p>
                  )}
                </div>
                <div className="field-actions">
                  <button 
                    className="edit-btn"
                    onClick={() => handleEdit(field)}
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(field.id)}
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}