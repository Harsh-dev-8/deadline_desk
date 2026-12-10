// In-memory token store — safer than localStorage (not readable by XSS)
let accessToken = null;
let refreshToken = null;

export const tokenStore = {
  setTokens(access, refresh) {
    accessToken = access;
    refreshToken = refresh || null;
  },

  getAccessToken() {
    return accessToken;
  },

  getRefreshToken() {
    return refreshToken;
  },

  clearTokens() {
    accessToken = null;
    refreshToken = null;
  },

  isAuthenticated() {
    return accessToken !== null;
  },
};

export default tokenStore;