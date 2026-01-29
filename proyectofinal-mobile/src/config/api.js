// src/config/api.js
// Configuración centralizada de la API para React Native
// ⚠️ La URL se carga de .env.local (EXPO_PUBLIC_API_URL)

import Constants from 'expo-constants';

const expoExtra = Constants.expoConfig?.extra;

// OBTENER URL DE EXPO_PUBLIC_API_URL (desde .env.local)
const API_URL = expoExtra?.apiUrl || 'http://localhost:5000';
const API_BASE = `${API_URL}/api`;

// URL del servidor (sin /api) para health check
export { API_URL };

const api = {
  baseURL: API_BASE,
  endpoints: {
    auth: {
      base: '/auth',
      login: '/auth/login',
      register: '/auth/register',
      logout: '/auth/logout',
      google: '/auth/google',
      googleWeb: '/auth/google-web',
      forgotPassword: '/auth/forgot-password',
      resetPassword: '/auth/reset-password',
      verifyEmail: '/auth/verify-email',
      resendVerification: '/auth/resend-verification',
    },
    usuarios: {
      list: '/usuarios',
      detail: (id) => `/usuarios/${id}`,
      me: '/usuarios/me',
      perfil: '/usuarios/perfil',
      update: (id) => `/usuarios/${id}`,
    },
    audio: {
      analyze: '/audio/analyze',
      upload: '/audio/upload',
    },
    analisis: {
      get: (id) => `/analisis/${id}`,
      audio: (id) => `/analisis/${id}/audio`,
      history: '/analisis/history',
      today: '/analisis/hoy',
      stats: '/analisis/stats',
    },
    juegos: {
      list: '/juegos',
      recomendados: '/juegos/recomendados',
      iniciar: '/juegos/iniciar',
      finalizar: '/juegos/finalizar',
      estadisticas: '/juegos/estadisticas',
      historial: '/juegos/historial',
    },
    alertas: {
      myAlerts: '/alertas/my-alerts',
      active: '/alertas/active',
    },
    recomendaciones: {
      list: '/recomendaciones',
      byAnalisis: (id) => `/recomendaciones/analisis/${id}`,
    },
    notificaciones: {
      list: '/notificaciones',
      unread: '/notificaciones/unread',
      markRead: (id) => `/notificaciones/${id}/read`,
      preferences: '/notificaciones/preferences',
    },
    grupos: {
      list: '/grupos',
      detail: (id) => `/grupos/${id}`,
      miembros: (id) => `/grupos/${id}/miembros`,
    },
    health: '/health',
  },
};

export default api;
