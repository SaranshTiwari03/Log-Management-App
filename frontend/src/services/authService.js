import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';
const TOKEN_KEY = 'logAppToken';
const USER_KEY = 'logAppUser';

export const login = async ({ email, password }) => {
  const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
  const { token, user } = response.data;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
};

export const signup = async ({ email, password, role, name }) => {
  const response = await axios.post(`${API_BASE_URL}/auth/signup`, { email, password, role, name });
  const { token, user } = response.data;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
};

export const googleLogin = (token) => {
  // Decode token to get user info (simple decode, not verify)
  const payload = JSON.parse(atob(token.split('.')[1]));
  const user = {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    avatar: payload.avatar,
    role: payload.role
  };
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
};

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => {
  const raw = localStorage.getItem(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getAuthHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const updateProfile = async ({ name, avatar }) => {
  const response = await axios.put(`${API_BASE_URL}/auth/profile`, { name, avatar }, {
    headers: getAuthHeaders()
  });
  const { user } = response.data;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const response = await axios.put(`${API_BASE_URL}/auth/password`, { currentPassword, newPassword }, {
    headers: getAuthHeaders()
  });
  return response.data;
};

export const deleteAccount = async () => {
  const response = await axios.delete(`${API_BASE_URL}/auth/account`, {
    headers: getAuthHeaders()
  });
  logout();
  return response.data;
};

export const getUsers = async () => {
  const response = await axios.get(`${API_BASE_URL}/auth/users`, {
    headers: getAuthHeaders()
  });
  return response.data.users;
};

export const updateUser = async (id, updates) => {
  const response = await axios.put(`${API_BASE_URL}/auth/users/${id}`, updates, {
    headers: getAuthHeaders()
  });
  return response.data.user;
};

export const deleteUser = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/auth/users/${id}`, {
    headers: getAuthHeaders()
  });
  return response.data;
};
