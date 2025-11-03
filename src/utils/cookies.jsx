import Cookies from 'js-cookie';

export const CookieKeys = {
  ACCESS_TOKEN: 'accessToken',
  TOKEN_TYPE: 'tokenType',
  USERNAME: 'username',
  EMAIL: 'email'
};

export const setAuthData = (authData) => {
  const secure = window.location.protocol === 'https:';
  
  Cookies.set(CookieKeys.ACCESS_TOKEN, authData.accessToken, {
    expires: 1, // 1 day
    secure: secure,
    sameSite: 'strict'
  });
  
  Cookies.set(CookieKeys.TOKEN_TYPE, authData.tokenType, {
    expires: 1,
    secure: secure,
    sameSite: 'strict'
  });

  Cookies.set(CookieKeys.USERNAME, authData.username, {
    expires: 1,
    secure: secure,
    sameSite: 'strict'
  });

  Cookies.set(CookieKeys.EMAIL, authData.email, {
    expires: 1,
    secure: secure,
    sameSite: 'strict'
  });
};

export const getAuthToken = () => {
  const token = Cookies.get(CookieKeys.ACCESS_TOKEN);
  const tokenType = Cookies.get(CookieKeys.TOKEN_TYPE) || 'Bearer'; // Default to Bearer
  
  return token ? `${tokenType} ${token}` : null;
};

// --- ADD THIS NEW FUNCTION ---
/**
 * Gets just the raw token, for WebSocket headers.
 */
export const getRawAuthToken = () => {
  return Cookies.get(CookieKeys.ACCESS_TOKEN);
};
// -----------------------------

export const getUserData = () => {
  const username = Cookies.get(CookieKeys.USERNAME);
  const email = Cookies.get(CookieKeys.EMAIL);
  
  return username ? { username, email } : null;
};

export const removeAuthData = () => {
  Cookies.remove(CookieKeys.ACCESS_TOKEN);
  Cookies.remove(CookieKeys.TOKEN_TYPE);
  Cookies.remove(CookieKeys.USERNAME);
  Cookies.remove(CookieKeys.EMAIL);
};

export const isAuthenticated = () => {
  return !!Cookies.get(CookieKeys.ACCESS_TOKEN);
};
