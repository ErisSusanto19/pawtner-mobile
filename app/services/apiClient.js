import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL + "/api";

console.log("[apiClient] Initializing with base URL:", API_BASE_URL);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync("user_token");
    console.log("[apiClient Request] URL:", config.url);
    if (token) {
      console.log("[apiClient Request] Token found, adding to headers.");
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.log("[apiClient Request] No token found.");
    }
    return config;
  },
  (error) => {
    console.error("[apiClient Request Error]", error);
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(
      "[apiClient Response] URL:",
      response.config.url,
      "Status:",
      response.status
    );
    console.log(
      "[apiClient Response] Data:",
      JSON.stringify(response.data, null, 2)
    );
    return response.data.data || response.data;
  },
  (error) => {
    if (error.response) {
      const { status, data, config } = error.response;
      if (status === 404 && config.url.endsWith("/cart")) {
        console.log("[apiClient] Cart not found (404), suppressing error log.");
        const customError = new Error(data.message || "Cart not found");
        customError.status = status;
        customError.data = data;
        return Promise.reject(customError);
      }
      console.error(
        `[apiClient Response Error] URL: ${config.url}, Status: ${status}`
      );
      console.error(
        "[apiClient Response Error] Data:",
        JSON.stringify(data, null, 2)
      );
      const message =
        data.message ||
        `The server returned an invalid response. Status: ${status}`;
      const customError = new Error(message);
      customError.status = status;
      customError.data = data;
      return Promise.reject(customError);
    } else if (error.request) {
      console.error(
        "[apiClient Response Error] No response received for request:",
        error.request
      );
      return Promise.reject(
        new Error("The request was made but no response was received.")
      );
    } else {
      console.error(
        "[apiClient Response Error] Error setting up request:",
        error.message
      );
      return Promise.reject(new Error(error.message));
    }
  }
);

export default apiClient;
