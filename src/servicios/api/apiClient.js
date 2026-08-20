import axios from "axios";
import { getGaClientId, logEventSafe } from "../firebase/analytics";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || "https://fake.server.com.mx/api",
  timeout: import.meta.env.VITE_APP_TIMEOUT_API || 10000,
});

apiClient.interceptors.request.use(
  (config) => {
    try {
      const App = JSON.parse(localStorage.getItem("App") || "{}");
      const clientId = getGaClientId();
      if (clientId) config.headers["x-ga-client-id"] = clientId;

      logEventSafe("api_request_start", {
        method: config.method?.toUpperCase() || "UNKNOWN",
        endpoint: config.url || "UNKNOWN",
        idbot: App?.idbot || "unknown",
        sessionApp: App?.sessionApp || "unknown",
      });
    } catch (err) {
      console.warn("Error preparing request analytics:", err);
    }
    return config;
  },
  (error) => {
    console.error("API Request Interceptor Error:", error);
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    try {
      const App = JSON.parse(localStorage.getItem("App") || "{}");
      logEventSafe("api_request_success", {
        method: response.config.method?.toUpperCase() || "UNKNOWN",
        endpoint: response.config.url || "UNKNOWN",
        status: response.status,
        idbot: App?.idbot || "unknown",
        sessionApp: App?.sessionApp || "unknown",
      });
    } catch (err) {
      console.warn("Error logging successful response:", err);
    }
    return response;
  },
  (error) => {
    const response = error.response;
    const config = error.config || {};
    const App = JSON.parse(localStorage.getItem("App") || "{}");
    const errorData = {
      method: config.method?.toUpperCase() || "UNKNOWN",
      endpoint: config.url || "UNKNOWN",
      status: response?.status || "NETWORK_ERROR",
      message: response?.data || error.message,
      idbot: App?.idbot || "unknown",
      sessionApp: App?.sessionApp || "unknown",
    };
    console.error("API Error:", errorData);
    try {
      logEventSafe("api_request_fail", errorData);
    } catch (err) {
      console.warn("Error logging failed API request:", err);
    }

    return Promise.reject(error);
  },
);

export default apiClient;
