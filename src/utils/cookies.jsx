import Cookies from 'js-cookie';

export const CookieKeys = {
  ACCESS_TOKEN: 'accessToken',
  TOKEN_TYPE: 'tokenType'
};

export const setAuthCookie = (token, tokenType = 'Bearer') => {
  const secure = window.location.protocol === 'https:';
  
  Cookies.set(CookieKeys.ACCESS_TOKEN, token, {
    expires: 1, // 1 day
    secure: secure,
    sameSite: 'strict'
  });
  
  Cookies.set(CookieKeys.TOKEN_TYPE, tokenType, {
    expires: 1,
    secure: secure,
    sameSite: 'strict'
  });
};

export const getAuthToken = () => {
  const token = Cookies.get(CookieKeys.ACCESS_TOKEN);
  const tokenType = Cookies.get(CookieKeys.TOKEN_TYPE);
  
  return token ? `${tokenType} ${token}` : null;
};

export const removeAuthCookie = () => {
  Cookies.remove(CookieKeys.ACCESS_TOKEN);
  Cookies.remove(CookieKeys.TOKEN_TYPE);
};

export const isAuthenticated = () => {
  return !!Cookies.get(CookieKeys.ACCESS_TOKEN);
};