const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// ============================================================
// TOKEN
// ============================================================

const getToken = () => {
  const civicVisionToken =
    localStorage.getItem("civicvision_token");

  if (civicVisionToken) {
    return civicVisionToken;
  }

  return localStorage.getItem("token");
};


// ============================================================
// USER
// ============================================================

const getUser = () => {
  try {
    const user =
      localStorage.getItem("civicvision_user");

    if (user) {
      return JSON.parse(user);
    }

    const oldUser =
      localStorage.getItem("user");

    if (oldUser) {
      return JSON.parse(oldUser);
    }

    return null;

  } catch (error) {
    console.error(
      "Unable to read stored user:",
      error
    );

    return null;
  }
};


// ============================================================
// COMMON API REQUEST
// ============================================================

const apiRequest = async (
  endpoint,
  options = {}
) => {

  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  // ----------------------------------------------------------
  // ADD JWT
  // ----------------------------------------------------------

  if (token) {
    headers["Authorization"] =
      `Bearer ${token}`;
  }

  console.log(
    `API Request: ${options.method || "GET"} ${endpoint}`
  );

  console.log(
    "Token available:",
    !!token
  );

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers
    }
  );

  // ----------------------------------------------------------
  // READ RESPONSE
  // ----------------------------------------------------------

  const contentType =
    response.headers.get(
      "content-type"
    );

  let data;

  if (
    contentType &&
    contentType.includes(
      "application/json"
    )
  ) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  // ----------------------------------------------------------
  // ERROR HANDLING
  // ----------------------------------------------------------

  if (!response.ok) {

    console.error(
      `API Error ${response.status}:`,
      data
    );

    let message =
      "Request failed";

    if (
      typeof data === "object" &&
      data !== null
    ) {

      if (
        typeof data.detail === "string"
      ) {
        message = data.detail;

      } else if (
        typeof data.message === "string"
      ) {
        message = data.message;

      } else {
        message =
          JSON.stringify(data);
      }

    } else if (
      typeof data === "string" &&
      data.trim()
    ) {
      message = data;
    }

    throw new Error(message);
  }

  return data;
};


// ============================================================
// AUTH
// ============================================================

export const loginUser = async (
  email,
  password
) => {

  return apiRequest(
    "/auth/login",
    {
      method: "POST",

      body: JSON.stringify({
        email,
        password
      })
    }
  );

};


export const registerUser = async (
  name,
  email,
  password
) => {

  return apiRequest(
    "/auth/register",
    {
      method: "POST",

      body: JSON.stringify({
        name,
        email,
        password
      })
    }
  );

};


// ============================================================
// COMPLAINTS
// ============================================================

export const getComplaints =
  async () => {

    return apiRequest(
      "/complaints/"
    );

  };


export const getComplaint =
  async (complaintId) => {

    return apiRequest(
      `/complaints/${complaintId}`
    );

  };


export const createComplaint =
  async (complaintData) => {

    return apiRequest(
      "/complaints/",
      {
        method: "POST",

        body: JSON.stringify(
          complaintData
        )
      }
    );

  };


export const updateComplaintStatus =
  async (
    complaintId,
    status
  ) => {

    return apiRequest(
      `/complaints/${complaintId}/status`,
      {
        method: "PATCH",

        body: JSON.stringify({
          status
        })
      }
    );

  };


// ============================================================
// ASSIGN COMPLAINT TO OFFICER
// ============================================================

export const assignComplaint =
  async (
    complaintId,
    officerId
  ) => {

    return apiRequest(
      `/complaints/${complaintId}/assign/${officerId}`,
      {
        method: "PATCH"
      }
    );

  };


// ============================================================
// SOP
// ============================================================

export const getSOP =
  async (complaintId) => {

    return apiRequest(
      `/complaints/${complaintId}/sop`
    );

  };


// ============================================================
// NOTIFICATIONS
// ============================================================

export const getNotifications =
  async (role) => {

    return apiRequest(
      `/notifications/${role}`
    );

  };


export const markNotificationRead =
  async (notificationId) => {

    return apiRequest(
      `/notifications/${notificationId}/read`,
      {
        method: "PATCH"
      }
    );

  };


export const markAllNotificationsRead =
  async (role) => {

    return apiRequest(
      `/notifications/read-all/${role}`,
      {
        method: "PATCH"
      }
    );

  };


// ============================================================
// STORED AUTH DATA
// ============================================================

export const getStoredUser = () => {

  return getUser();

};


export const getStoredToken = () => {

  return getToken();

};


// ============================================================
// LOGOUT
// ============================================================

export const logoutUser = () => {

  localStorage.removeItem(
    "civicvision_token"
  );

  localStorage.removeItem(
    "civicvision_user"
  );

  localStorage.removeItem(
    "token"
  );

  localStorage.removeItem(
    "user"
  );

};


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default {

  loginUser,

  registerUser,

  getComplaints,

  getComplaint,

  createComplaint,

  updateComplaintStatus,

  assignComplaint,

  getSOP,

  getNotifications,

  markNotificationRead,

  markAllNotificationsRead,

  getStoredUser,

  getStoredToken,

  logoutUser

};