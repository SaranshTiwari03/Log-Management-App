import axios from 'axios';
import { getAuthHeaders } from './authService';

const API_BASE_URL = 'http://localhost:8000';

export const fetchLogs = async (params) => {
  const response = await axios.get(`${API_BASE_URL}/logs`, {
    params,
    headers: getAuthHeaders()
  });
  return response.data;
};

export const deleteLog = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/logs/${id}`, {
    headers: getAuthHeaders()
  });
  return response.data;
};