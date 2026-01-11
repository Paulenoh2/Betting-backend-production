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
