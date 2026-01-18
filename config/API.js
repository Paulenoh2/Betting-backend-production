import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Determine backend URL based on environment
const getBaseURL = (env) => {
  switch(env) {
    case 'development-local':
      return 'http://localhost:8080/api';
    case 'development-emulator':
      return 'http://10.0.2.2:8080/api';
    case 'development-device':
      return 'http://192.168.18.16:8080/api'; // Replace with your LAN IP
    case 'production':
    default:
      return 'https://your-backend-name.onrender.com/api'; // Replace with deployed backend
  }
};

// Create Axios instance with JWT interceptor
export const createAPI = async () => {
  const env = await AsyncStorage.getItem('app_environment') || 'production';
  const API = axios.create({
    baseURL: getBaseURL(env),
    headers: { 'Content-Type': 'application/json', 'X-App-Version': '1.0.0' },
    timeout: 30000,
  });

  API.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  }, (error) => Promise.reject(error));

  API.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (!error.response) return Promise.reject({ ...error, message: 'Network error. Check your connection.' });
      const { status } = error.response;
      if (status === 401 || status === 403) await AsyncStorage.removeItem('token');
      return Promise.reject(error);
    }
  );

  return API;
};

// Utility to test backend connection
export const testBackendConnection = async () => {
  try {
    const API = await createAPI();
    const res = await API.get('/health');
    return { connected: true, message: 'Backend connected', data: res.data };
  } catch (error) {
    return { connected: false, message: error.message || 'Failed to connect', error };
  }
};

// Switch environment for testing
export const setEnvironment = async (env) => {
  try {
    await AsyncStorage.setItem('app_environment', env);
    console.log(`Environment set to: ${env}`);
    return true;
  } catch {
    return false;
  }
};







/*
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create Axios instance
const API = axios.create({
  //baseURL: 'http://localhost:8080/api', // or your local IP if testing on a device

  //baseURL: 'http://10.0.2.2:8080/api',
  baseURL: 'http://192.168.18.16:8080/api',




  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // optional: 10s timeout
});

// Add JWT token automatically to requests
API.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token'); // get saved JWT
      if (token) {
        config.headers.Authorization = `Bearer ${token}`; // attach token
      }
    } catch (err) {
      console.warn('Failed to get token from storage', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: handle 401/403 globally
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn('Unauthorized - token may be invalid or expired');
      // Optional: remove token or redirect to login
      await AsyncStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default API;

*/

