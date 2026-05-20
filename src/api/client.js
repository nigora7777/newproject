// import axios from 'axios';
// import { useTokenStore } from '../store/tokenStore';

// export const api = axios.create({
//   baseURL: process.env.REACT_APP_API_URL || '/api/v1',
//   withCredentials: true,
// });

// api.interceptors.request.use((config) => {
//   const token = useTokenStore.getState().token;
//   if (token) {
//     config.headers = config.headers ?? {};
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

import axios from 'axios';
import { useTokenStore } from '../store/tokenStore';

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api/v1',
  withCredentials: true, // Бекендер просил куки? Если авторизация СТРОГО по Bearer, это может быть лишним, но оставим.
});

api.interceptors.request.use((config) => {
  // Получаем свежий токен напрямую из хранилища Zustand
  const token = useTokenStore.getState().token;
  
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});