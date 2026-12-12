const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://zooming-dream-production-6a3e6ad9.up.railway.app/api/v1";
// ==========================================
// AUTHENTICATION HELPERS
// ==========================================

export const getToken = () =>
  localStorage.getItem("worksphereToken");

export const getCompanyId = () =>
  localStorage.getItem("worksphereCompanyId");

// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const companyId = getCompanyId();

  const headers = new Headers(options.headers || {});

  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (companyId) {
    headers.set("X-Company-Id", companyId);
  }

  console.log("API REQUEST CHECK:", {
    endpoint,
    method: options.method || "GET",
    tokenPresent: !!token,
    companyId,
  });

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const responseText = await response.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  console.log("API RESPONSE CHECK:", {
    endpoint,
    status: response.status,
    ok: response.ok,
    data,
  });

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      data?.detail ||
      (typeof data === "string" ? data : null) ||
      `Request failed (${response.status})`;

    const error = new Error(message);
    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================

export const authApi = {
  login: (payload) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// ==========================================
// COMPANY APIs
// ==========================================

export const companyApi = {
  register: (payload) =>
    apiRequest("/companies/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// ==========================================
// PROJECT APIs
// ==========================================

export const projectApi = {
  getAll: () => apiRequest("/projects"),

  getById: (projectId) =>
    apiRequest(`/projects/${projectId}`),

  create: (payload) =>
    apiRequest("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (projectId, payload) =>
    apiRequest(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  archive: (projectId) =>
    apiRequest(`/projects/${projectId}/archive`, {
      method: "PATCH",
    }),
    getArchived: () => apiRequest("/projects/archived"),

restore: (projectId) =>
  apiRequest(`/projects/${projectId}/restore`, {
    method: "PATCH",
  }),
};

// ==========================================
// TASK APIs
// ==========================================

export const taskApi = {
  getAll: (projectId) =>
    apiRequest(`/projects/${projectId}/tasks`),

  getById: (projectId, taskId) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}`),

  create: (projectId, payload) =>
    apiRequest(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (projectId, taskId, payload) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  updateStatus: (projectId, taskId, status) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  delete: (projectId, taskId) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}`, {
      method: "DELETE",
    }),

  addComment: (projectId, taskId, payload) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getComments: (projectId, taskId) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}/comments`),

  getActivities: (projectId, taskId) =>
    apiRequest(`/projects/${projectId}/tasks/${taskId}/activities`),

  getRecentActivities: () =>
    apiRequest("/projects/activities/recent"),
};

// ==========================================
// EMPLOYEE APIs
// ==========================================

export const employeeApi = {
  getAll: () => apiRequest("/employees"),

  register: (payload) =>
    apiRequest("/employees", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateRole: (userId, role) =>
    apiRequest(`/employees/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  updateStatus: (userId, status) =>
    apiRequest(`/employees/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};

// ==========================================
// MY TEAM APIs
// ==========================================

export const teamApi = {
  getMyTeam: () =>
    apiRequest("/team/my-team"),
};

// ==========================================
// PROJECT MEMBER APIs
// ==========================================

export const projectMemberApi = {
  getAll: (projectId) =>
    apiRequest(`/projects/${projectId}/members`),

  add: (projectId, payload) =>
    apiRequest(`/projects/${projectId}/members`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  remove: (projectId, userId) =>
    apiRequest(`/projects/${projectId}/members/${userId}`, {
      method: "DELETE",
    }),
};
