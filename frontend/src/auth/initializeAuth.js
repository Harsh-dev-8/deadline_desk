import tokenStore from "../scripts/tokenStore";
import { refreshAccessTokenApi } from "./refreshAccessTokenApi";

export async function initializeAuth() {
  if (tokenStore.isAuthenticated()) return true;
  try {
    const data = await refreshAccessTokenApi();
    return !!data.access;
  } catch {
    return false;
  }
}
