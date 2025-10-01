import React, { useEffect, useState } from "react";
import { getAgentDashboard } from "../api";
import OnboardPerson from "./OnboardPerson";
import PersonDetails from "./PersonDetails";
import "../frontend/AgentDashboard.css";

export default function AgentDashboard({ agent }) {
  const [people, setPeople] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const userEmail = localStorage.getItem("email");

  const fetchPeople = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getAgentDashboard(page, 8);
      if (response.people) {
        setPeople(response.people);
        setPagination(response.pagination);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("Failed to fetch people:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeople(1);
  }, []);

  function refreshPeople() {
    fetchPeople(currentPage);
  }

  const handlePreviousPage = () => {
    if (pagination?.has_prev) {
      fetchPeople(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination?.has_next) {
      fetchPeople(currentPage + 1);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const formatFieldName = (fieldName) => {
    return fieldName
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  // If a person is selected, show their details
  if (selectedPerson) {
    return (
      <PersonDetails
        person_id={selectedPerson}
        adminView={false}
        onBack={() => setSelectedPerson(null)}
      />
    );
  }

  return (
    <div className="agent-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Agent Dashboard</h1>
            <p>Welcome, {userEmail}</p>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      {pagination && (
        <div className="stats-container">
          <div className="stat-card">
            <h3 className="stat-number">{pagination.total_items || 0}</h3>
            <p className="stat-label">Total People Onboarded</p>
          </div>
        </div>
      )}

      {/* Onboard Person Section */}
      <div className="onboard-section">
        <OnboardPerson onOnboard={refreshPeople} />
      </div>

      {/* People List */}
      <div className="people-section">
        <h2 className="section-title">Your Onboarded People</h2>
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#7f8c8d" }}>
            Loading people...
          </div>
        ) : people.length === 0 ? (
          <div className="empty-state">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM12 7C13.1 7 14 7.9 14 9C14 10.1 13.1 11 12 11C10.9 11 10 10.1 10 9C10 7.9 10.9 7 12 7ZM12 12C15.31 12 18 14.69 18 18V20H6V18C6 14.69 8.69 12 12 12Z"
                fill="currentColor"
              />
            </svg>
            <h3>No People Onboarded</h3>
            <p>Use the form above to onboard your first person.</p>
          </div>
        ) : (
          <>
            <div className="people-grid">
              {people.map((person) => (
                <div key={person.id} className="person-card">
                  <h3 className="person-name">{person.name}</h3>

                  {/* ✅ Show only filled custom fields dynamically */}
                  {person.custom_fields &&
                    Object.entries(person.custom_fields).map(([key, value]) => {
                      if (!value) return null;
                      return (
                        <p key={key} className="person-details">
                          {formatFieldName(key)}: {value}
                        </p>
                      );
                    })}

                  <div className="person-stats">
                    <span>📝 {person.total_reviews || 0} reviews</span>
                    <span>📷 {person.total_photos || 0} photos</span>
                  </div>
                  <button
                    className="details-button"
                    onClick={() => setSelectedPerson(person.id)}
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>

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
