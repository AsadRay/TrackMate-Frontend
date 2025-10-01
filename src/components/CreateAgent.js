import React, { useState, useEffect } from "react";
import { createAgent } from "../api";
import "../frontend/CreateAgent.css";

export default function CreateAgent({ onAgentCreated }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleCreate(e) {
    e.preventDefault();
    setMsg("");
    setIsLoading(true);

    try {
      const res = await createAgent(email, password);
      if (res.msg === "Agent created successfully") {
        setMsg("Agent created successfully!");
        setEmail("");
        setPassword("");
        onAgentCreated && onAgentCreated();
      } else {
        setMsg(res.msg || "Error creating agent");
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
    <div className="create-agent-container">
      <h3 className="create-agent-title">Create New Agent</h3>
      <form onSubmit={handleCreate} className="create-agent-form">
        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            value={email}
            type="email"
            placeholder="agent@example.com"
            onChange={(e) => setEmail(e.target.value)}
            required
            className="form-input"
            disabled={isLoading}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            value={password}
            type="password"
            placeholder="Enter password"
            onChange={(e) => setPassword(e.target.value)}
            required
            className="form-input"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          className="submit-button"
          disabled={isLoading}
        >
          {isLoading ? "Creating..." : "Create Agent"}
        </button>
        {msg && (
          <div
            className={`form-message ${
              msg.includes("success") ? "success" : "error"
            }`}
          >
            {msg}
          </div>
        )}
      </form>
    </div>
  );
}