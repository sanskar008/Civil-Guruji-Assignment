import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(
      `Making ${config.method?.toUpperCase()} request to ${config.url}`
    );
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Lead API functions
export const leadAPI = {
  // Get all leads with pagination and filters
  getLeads: (params = {}) => {
    return api.get("/leads", { params });
  },

  // Get a single lead by ID
  getLead: (id) => {
    return api.get(`/leads/${id}`);
  },

  // Create a new lead
  createLead: (leadData) => {
    return api.post("/leads", leadData);
  },

  // Update a lead
  updateLead: (id, leadData) => {
    return api.put(`/leads/${id}`, leadData);
  },

  // Delete a lead
  deleteLead: (id) => {
    return api.delete(`/leads/${id}`);
  },

  // Get lead statistics
  getStats: () => {
    return api.get("/leads/stats");
  },
};

export default api;
