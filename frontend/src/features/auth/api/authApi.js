import { apiRequest } from "@/lib/apiClient";
export const authApi = {
  login: (data) => apiRequest("/user/login/", { method: "POST", body: JSON.stringify(data) }),
  signup: (data) => apiRequest("/user/signup/", { method: "POST", body: JSON.stringify(data) }),
};
