import React, { useEffect, useState } from "react";
import { getAdminAgents } from "../api";
import CreateAgent from "./CreateAgent";
import AgentPeopleView from "./AgentPeopleView";
import FieldManager from "./FieldManager";
import "../frontend/AdminDashboard.css";

export default function AdminDashboard({ admin }) {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showFieldManager, setShowFieldManager] = useState(false);
  const userEmail = localStorage.getItem("email");

  const fetchAgents = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getAdminAgents(page, 10);
      if (response.agents) {
        setAgents(response.agents);
        setPagination(response.pagination);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents(1);
  }, []);

  function refreshAgents() {
    fetchAgents(currentPage);
  }

  const handlePreviousPage = () => {
    if (pagination?.has_prev) {
      fetchAgents(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination?.has_next) {
      fetchAgents(currentPage + 1);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  // If an agent is selected, show their people
  if (selectedAgent) {
    return (
      <AgentPeopleView
        agent={selectedAgent}
        onBack={() => setSelectedAgent(null)}
      />
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {userEmail}</p>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-container">
        <div className="stat-card">
          <h3 className="stat-number">{pagination?.total_items || 0}</h3>
          <p className="stat-label">Total Agents</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">
            {agents.reduce((sum, agent) => sum + (agent.people?.length || 0), 0)}
          </h3>
          <p className="stat-label">Total People</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">
            {agents.reduce((sum, agent) => sum + (agent.onboarded_count || 0), 0)}
          </h3>
          <p className="stat-label">Total Onboarded</p>
        </div>
      </div>

      {/* Field Configuration Toggle */}
      <div className="section-toggle">
        <button 
          className={`toggle-button ${showFieldManager ? 'active' : ''}`}
          onClick={() => setShowFieldManager(!showFieldManager)}
        >
          {showFieldManager ? '📋 Hide Field Configuration' : '⚙️ Configure Onboarding Fields'}
        </button>
      </div>

      {/* Field Manager Section */}
      {showFieldManager && <FieldManager onFieldsUpdated={() => {}} />}

      {/* Create Agent Section */}
      <CreateAgent onAgentCreated={refreshAgents} />

      {/* Agents Table */}
      <div className="table-container">
        <h2 className="table-title">Agents List</h2>
        {loading ? (
          <div className="loading-container">Loading agents...</div>
        ) : (
          <>
            <table className="agents-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Agent ID</th>
                  <th>People Count</th>
                  <th>Onboarded</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent) => (
                  <tr key={agent.agent_id}>
                    <td>{agent.email}</td>
                    <td>{agent.agent_id}</td>
                    <td>{agent.people?.length || 0}</td>
                    <td>{agent.onboarded_count || 0}</td>
                    <td>
                      <button
                        className="view-button"
                        onClick={() => setSelectedAgent(agent)}
                      >
                        View People
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {pagination && pagination.total_pages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-button"
                  onClick={handlePreviousPage}
                  disabled={!pagination.has_prev || loading}
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {currentPage} of {pagination.total_pages}
                </span>
                <button
                  className="pagination-button"
                  onClick={handleNextPage}
                  disabled={!pagination.has_next || loading}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}