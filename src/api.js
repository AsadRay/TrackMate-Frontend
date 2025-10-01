const API_URL = "https://trackmate-backend-1-1.onrender.com";

function getAuthHeaders(includeContentType = true) {
  const token = localStorage.getItem("token");
  const headers = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
}


export async function login(email, password, isAdmin) {
  const path = isAdmin ? "/admin/login" : "/login";
  const res = await fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();

  if (res.ok && data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user_id", data.user_id);
    localStorage.setItem("role", data.role);
    localStorage.setItem("email", data.email);
  }

  return data;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user_id");
  localStorage.removeItem("role");
  localStorage.removeItem("email");
}

export function getCurrentUser() {
  return {
    token: localStorage.getItem("token"),
    user_id: localStorage.getItem("user_id"),
    role: localStorage.getItem("role"),
    email: localStorage.getItem("email"),
  };
}


export async function createAgent(email, password) {
  const res = await fetch(API_URL + "/admin/create_agent", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function getAdminAgents(page = 1, per_page = 10) {
  const res = await fetch(
    `${API_URL}/admin/view_agents?page=${page}&per_page=${per_page}`,
    { headers: getAuthHeaders(false) }
  );
  return res.json();
}

export async function getAdminPerson(person_id) {
  const res = await fetch(API_URL + `/admin/view_person/${person_id}`, {
    headers: getAuthHeaders(false),
  });
  return res.json();
}


export async function getFieldConfigurations() {
  const res = await fetch(API_URL + "/field-configurations", {
    headers: getAuthHeaders(false),
  });
  return res.json();
}

export async function createFieldConfiguration(fieldData) {
  const res = await fetch(API_URL + "/admin/field-configurations", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(fieldData),
  });
  return res.json();
}

export async function updateFieldConfiguration(fieldId, fieldData) {
  const res = await fetch(API_URL + `/admin/field-configurations/${fieldId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(fieldData),
  });
  return res.json();
}

export async function deleteFieldConfiguration(fieldId) {
  const res = await fetch(API_URL + `/admin/field-configurations/${fieldId}`, {
    method: "DELETE",
    headers: getAuthHeaders(false),
  });
  return res.json();
}


export async function onboardPerson(person) {
  const res = await fetch(API_URL + "/agent/onboard", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(person),
  });
  return res.json();
}

export async function getAgentDashboard(page = 1, per_page = 10) {
  const res = await fetch(
    API_URL + `/agent/dashboard?page=${page}&per_page=${per_page}`,
    { headers: getAuthHeaders(false) }
  );
  return res.json();
}

export async function getPersonDetails(person_id) {
  const res = await fetch(API_URL + `/agent/person/${person_id}`, {
    headers: getAuthHeaders(false),
  });
  return res.json();
}

export async function addReview(person_id, text) {
  const res = await fetch(API_URL + `/agent/add_review/${person_id}`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  return res.json();
}

export async function uploadPhoto(person_id, file) {
  const formData = new FormData();
  formData.append("photo", file);

  const res = await fetch(API_URL + `/agent/upload_photo/${person_id}`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: formData,
  });
  return res.json();
}


export async function getReviews(person_id, page = 1, per_page = 10) {
  const res = await fetch(
    API_URL + `/get_reviews/${person_id}?page=${page}&per_page=${per_page}`,
    { headers: getAuthHeaders(false) }
  );
  return res.json();
}

export async function getPhotos(person_id, page = 1, per_page = 10) {
  const res = await fetch(
    API_URL + `/get_photos/${person_id}?page=${page}&per_page=${per_page}`,
    { headers: getAuthHeaders(false) }
  );
  return res.json();
}
