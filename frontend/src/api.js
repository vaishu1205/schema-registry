import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000";
const API_KEY = process.env.REACT_APP_API_KEY || "a-secure-test-api-key-12345";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const authHeaders = {
  "X-API-KEY": API_KEY,
};

export const getSubjects = () => api.get("/api/schemas/subjects");

export const getVersions = (subject) =>
  api.get(`/api/schemas/${subject}/versions`);

export const getSchema = (subject, version) =>
  api.get(`/api/schemas/${subject}/versions/${version}`);

export const registerSchema = (subject, schema) =>
  api.post(`/api/schemas/${subject}`, { schema }, { headers: authHeaders });

export const checkCompatibility = (subject, schema) =>
  api.post(
    `/api/schemas/${subject}/compatibility`,
    { schema },
    { headers: authHeaders },
  );

export const deprecateVersion = (subject, version) =>
  api.delete(`/api/schemas/${subject}/versions/${version}`, {
    headers: authHeaders,
  });

export const validatePayload = (subject, payload) =>
  api.post(`/api/validate/${subject}`, payload);

export default api;
