import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const email = await AsyncStorage.getItem('email');
        const id = await AsyncStorage.getItem('userId');
        const role = await AsyncStorage.getItem('role');

        if (token && email && id) {
          setUser({ id: parseInt(id), email, role, token });
        }
      } catch (err) {
        console.error('Error loading user:', err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (data) => {
    const { token, email, id, role } = data;
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('email', email);
    await AsyncStorage.setItem('userId', id.toString());
    await AsyncStorage.setItem('role', role);
    setUser({ id, email, role, token });
  };

  const logout = async () => {
    await AsyncStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
