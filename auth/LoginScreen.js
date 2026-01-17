import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, ScrollView, Image
} from 'react-native';
import { AuthContext } from '../config/AuthContext';
import API from '../config/API';
import { Ionicons } from '@expo/vector-icons'; // For eye icon, if using expo

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Toggle for show/hide password
  const { login } = useContext(AuthContext);

  // Password validation function
  const isPasswordValid = (pass) => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*[0-9]).{6,}$/; 
    return passwordRegex.test(pass);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMessage('Please enter both email and password');
      return;
    }

    if (!isPasswordValid(password)) {
      setErrorMessage('Password must be at least 6 characters, include 1 uppercase letter and 1 number');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await API.post('/auth/login', { email, password });
      const { token, id, email: userEmail, role } = response.data;

      if (!token) throw new Error('Invalid response from server');

      await login({ token, id, email: userEmail, role });

    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.loginContainer}>
        <View style={styles.loginForm}>
          <Image source={require('../assets/logo1.jpg')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>Login</Text>

          <TextInput
            style={styles.input} placeholder="Email"
            value={email} onChangeText={setEmail}
            autoCapitalize="none" keyboardType="email-address"
          />

          {/* Password input with show/hide toggle */}
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, { flex: 1 }]} placeholder="Password"
              value={password} onChangeText={setPassword}
              secureTextEntry={!showPassword} // Toggle visibility
            />
            <View style={styles.passwordIcons}>
              {/* ✅ Show green checkmark only if password is valid */}
              {password.length > 0 && isPasswordValid(password) && (
                <Text style={{ color: 'green', fontWeight: 'bold', marginRight: 8 }}>✓</Text>
              )}
              {/* Show/hide password toggle */}
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye' : 'eye-off'} size={20} color="#888" />
              </TouchableOpacity>
            </View>
          </View>

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin} disabled={isLoading}
          >
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.link}>Don’t have an account? Sign up</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.link}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1 },
  loginContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#315265ff', minHeight: '100%' },
  loginForm: { backgroundColor: '#fff', padding: 40, borderRadius: 15, width: '100%', maxWidth: 420, elevation: 10, alignItems: 'center' },
  logo: { width: 120, height: 120, marginBottom: 20 },
  title: { marginBottom: 25, fontSize: 26, color: '#2c3e50', fontWeight: 'bold' },
  input: { width: '100%', padding: 12, borderColor: '#ddd', borderWidth: 1, borderRadius: 8, marginBottom: 15 },
  button: { width: '100%', padding: 12, backgroundColor: '#3498db', borderRadius: 8, alignItems: 'center', marginTop: 15 },
  buttonDisabled: { backgroundColor: '#ccc' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  link: { marginTop: 15, fontSize: 15, color: '#3498db' },
  errorText: { color: 'red', textAlign: 'center', marginBottom: 10 },

  // Password container and icons
  passwordContainer: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  passwordIcons: { flexDirection: 'row', position: 'absolute', right: 15, alignItems: 'center', zIndex: 10 }
});

export default LoginScreen;
