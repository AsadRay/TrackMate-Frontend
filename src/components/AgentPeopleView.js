import React, { useState } from "react";
import PersonDetails from "./PersonDetails";
import "../frontend/AgentPeopleView.css";

export default function AgentPeopleView({ agent, onBack }) {
  const [selectedPerson, setSelectedPerson] = useState(null);

  // If a person is selected, show their details
  if (selectedPerson) {
    return (
      <PersonDetails
        person_id={selectedPerson}
        adminView={true}
        onBack={() => setSelectedPerson(null)}
      />
    );
  }

  return (
    <div className="agent-people-view">
      <div className="agent-people-container">
        {/* Header */}
        <div className="agent-people-header">
          <div className="header-left">
            <h1>Agent: {agent.email}</h1>
            <p>Viewing people onboarded by this agent</p>
          </div>
          <button className="back-button" onClick={onBack}>
            Back to Agents
          </button>
        </div>

        {/* People List */}
        <div className="people-section">
          <h2 className="section-title">Onboarded People</h2>
          {agent.people && agent.people.length > 0 ? (
            <div className="people-grid">
              {agent.people.map((person) => {
                // Fallback: use custom_fields if top-level is missing
                const age =
                  person.age || person.custom_fields?.age || "N/A";
                const height =
                  person.height || person.custom_fields?.height || "N/A";
                const weight =
                  person.weight || person.custom_fields?.weight || "N/A";

                return (
                  <div key={person.id} className="person-card">
                    <h3 className="person-name">{person.name}</h3>
                    <p className="person-details">Age: {age}</p>
                    <p className="person-details">Height: {height}</p>
                    <p className="person-details">Weight: {weight}</p>
                    <div className="person-stats">
                      <span>📝 {person.total_reviews || 0} reviews</span>
                      <span>📷 {person.total_photos || 0} photos</span>
                    </div>
                    <button
                      className="view-details-button"
                      onClick={() => setSelectedPerson(person.id)}
                    >
                      View Details
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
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
              <p>This agent hasn't onboarded anyone yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
