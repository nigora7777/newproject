

import axios from 'axios';
import { useTokenStore } from '../store/tokenStore';

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api/v1',
  
});

api.interceptors.request.use((config) => {
  // Получение токена из хранилища Zustand
  const token = useTokenStore.getState().token;
  
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});