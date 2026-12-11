let accessToken = null;

export const tokenStore = {
  setAccessToken(access) {
    accessToken = access;
  },
  getAccessToken() { return accessToken; },
  clearTokens() { accessToken = null; },
  isAuthenticated() { return accessToken !== null; },
};
export default tokenStore;
