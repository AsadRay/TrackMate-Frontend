import React, { useEffect, useState } from "react";
import {
  getPersonDetails,
  getAdminPerson,
  addReview,
  uploadPhoto,
  getPhotos,
  getReviews,
} from "../api";
import "../frontend/PersonDetails.css";

export default function PersonDetails({ person_id, adminView = false, onBack }) {
  const [person, setPerson] = useState(null);
  const [reviewsByDate, setReviewsByDate] = useState({});
  const [photosByDate, setPhotosByDate] = useState({});
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedImage, setExpandedImage] = useState(null);

  const [reviewText, setReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");

  useEffect(() => {
    fetchPersonData();
    fetchPhotos();
    fetchReviews();
  }, [person_id, adminView]);

  async function fetchPersonData() {
    setLoading(true);
    setError("");
    try {
      const data = adminView
        ? await getAdminPerson(person_id)
        : await getPersonDetails(person_id);

      if (data.person) {
        setPerson(data.person);
        setStats(data.stats || {});
      } else if (data.id) {
        setPerson(data);
        setStats({});
      } else {
        setError(data.msg || "Failed to load person details");
      }
    } catch (err) {
      setError("Error loading person details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchPhotos() {
    try {
      const data = await getPhotos(person_id, 1, 100);
      if (data.photos) {
        const grouped = {};
        data.photos.forEach((photo) => {
          const date = photo.timestamp.split("T")[0];
          if (!grouped[date]) grouped[date] = [];
          grouped[date].push(photo);
        });
        setPhotosByDate(grouped);
      }
    } catch (err) {
      console.error("Error fetching photos:", err);
    }
  }

  async function fetchReviews() {
    try {
      const data = await getReviews(person_id, 1, 50);
      if (data.reviews) {
        const grouped = {};
        data.reviews.forEach((review) => {
          if (!grouped[review.date]) grouped[review.date] = [];
          grouped[review.date].push(review);
        });
        setReviewsByDate(grouped);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    }
  }

  async function handleAddReview(e) {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmittingReview(true);
    setReviewMessage("");

    try {
      const result = await addReview(person_id, reviewText);
      if (result.msg === "Review added" || result.review_id) {
        setReviewMessage("Review added successfully!");
        setReviewText("");
        await fetchReviews();
        await fetchPersonData();
      } else {
        setReviewMessage(result.msg || "Failed to add review");
      }
    } catch (err) {
      setReviewMessage("Error adding review");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handlePhotoUpload(e) {
    e.preventDefault();
    if (!selectedFile) return;

    setUploadingPhoto(true);
    setPhotoMessage("");

    try {
      const result = await uploadPhoto(person_id, selectedFile);
      if (result.url || result.photo_id) {
        setPhotoMessage("Photo uploaded successfully!");
        setSelectedFile(null);
        await fetchPhotos();
        await fetchPersonData();
      } else {
        setPhotoMessage(result.msg || "Failed to upload photo");
      }
    } catch (err) {
      setPhotoMessage("Error uploading photo");
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  }

  function formatFieldName(fieldName) {
    return fieldName
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  if (loading) {
    return (
      <div className="person-details-container">
        <div className="loading-state">Loading person details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="person-details-container">
        <div className="error-state">{error}</div>
        {onBack && (
          <button className="back-button" onClick={onBack}>
            Go Back
          </button>
        )}
      </div>
    );
  }

  if (!person) {
    return (
      <div className="person-details-container">
        <div className="error-state">Person not found</div>
      </div>
    );
  }

  const allDates = Array.from(
    new Set([...Object.keys(reviewsByDate), ...Object.keys(photosByDate)])
  ).sort((a, b) => new Date(b) - new Date(a));

  return (
    <div className="person-details-container">
      {/* Header */}
      <div className="details-header">
        {onBack && (
          <button className="back-button" onClick={onBack}>
            ← Back
          </button>
        )}
        <h1 className="person-name">{person.name}</h1>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-info">
            <h3>{stats.total_reviews || 0}</h3>
            <p>Total Reviews</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📷</div>
          <div className="stat-info">
            <h3>{stats.total_photos || 0}</h3>
            <p>Total Photos</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3>{stats.days_tracked || 0}</h3>
            <p>Days Tracked</p>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="info-section">
        <h2 className="section-title">Basic Information</h2>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Name:</span>
            <span className="info-value">{person.name}</span>
          </div>
          {person.age && (
            <div className="info-item">
              <span className="info-label">Age:</span>
              <span className="info-value">{person.age}</span>
            </div>
          )}
          {person.height && (
            <div className="info-item">
              <span className="info-label">Height:</span>
              <span className="info-value">{person.height}</span>
            </div>
          )}
          {person.weight && (
            <div className="info-item">
              <span className="info-label">Weight:</span>
              <span className="info-value">{person.weight}</span>
            </div>
          )}
          {person.custom_fields &&
            Object.entries(person.custom_fields).map(([key, value]) => (
              <div key={key} className="info-item">
                <span className="info-label">{formatFieldName(key)}:</span>
                <span className="info-value">{value || "N/A"}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Add Review & Upload Photo */}
      {!adminView && (
        <div className="add-section">
          {/* Review Form */}
          <form className="review-form" onSubmit={handleAddReview}>
            <input
              type="text"
              className="review-input"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write a review..."
              disabled={submittingReview}
            />
            <button type="submit" className="submit-btn" disabled={submittingReview}>
              {submittingReview ? "Adding..." : "✍️ Add Review"}
            </button>
            {reviewMessage && (
              <div
                className={`form-message ${
                  reviewMessage.includes("success") ? "success" : "error"
                }`}
              >
                {reviewMessage}
              </div>
            )}
          </form>

          {/* Photo Upload Form */}
          <form className="photo-form" onSubmit={handlePhotoUpload}>
            <input
              type="file"
              className="file-input"
              onChange={handleFileChange}
              disabled={uploadingPhoto}
            />
            <button type="submit" className="submit-btn" disabled={uploadingPhoto}>
              {uploadingPhoto ? "Uploading..." : "📷 Upload Photo"}
            </button>
            {photoMessage && (
              <div
                className={`form-message ${
                  photoMessage.includes("success") ? "success" : "error"
                }`}
              >
                {photoMessage}
              </div>
            )}
          </form>
        </div>
      )}

      {/* Timeline */}
      <div className="reviews-section">
        <h2 className="section-title">Timeline</h2>
        {allDates.length === 0 ? (
          <div className="empty-state">No reviews or photos yet</div>
        ) : (
          allDates.map((date) => {
            const formattedDate = new Date(date).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            });

            return (
              <div key={date} className="review-date-group">
                <h3 className="review-date">{formattedDate}</h3>

                {/* Reviews */}
                {reviewsByDate[date]?.map((review) => (
                  <div key={review.id} className="review-card">
                    <p className="review-text">{review.text}</p>
                    {review.time && (
                      <span className="review-time">{review.time}</span>
                    )}
                  </div>
                ))}

                {/* Photos */}
                {photosByDate[date]?.length > 0 && (
                  <div className="photos-inline">
                    {photosByDate[date].map((photo) => (
                      <div
                        key={photo.id}
                        className="photo-card-inline"
                        onClick={() => setExpandedImage(photo.url)}
                      >
                        <img
                          src={photo.url}
                          alt="Person"
                          className="photo-thumbnail"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Expanded Image Modal */}
      {expandedImage && (
        <div
          className="expanded-image-modal"
          onClick={() => setExpandedImage(null)}
        >
          <div className="expanded-image-container">
            <img
              src={expandedImage}
              alt="Expanded"
              className="expanded-image"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              className="expanded-image-close"
              onClick={() => setExpandedImage(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
