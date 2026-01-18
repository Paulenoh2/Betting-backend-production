// SignupScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import API from '../config/API';
import { Ionicons } from '@expo/vector-icons';

/* 🔒 SAFE COLORS FOR ALL ANDROID DEVICES */
const INPUT_TEXT_COLOR = '#111827';   // dark readable text
const PLACEHOLDER_COLOR = '#6B7280';  // visible on all phones
const INPUT_BG_COLOR = '#FFFFFF';

const SignupScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isPasswordValid = (pass) => {
    const regex = /^(?=.*[A-Z])(?=.*[0-9]).{6,}$/;
    return regex.test(pass);
  };

  const handleSignup = async () => {
    if (!fullName || !username || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!isPasswordValid(password)) {
      Alert.alert(
        'Error',
        'Password must be at least 6 characters, include 1 uppercase letter and 1 number'
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const userData = {
        fullName,
        username,
        email,
        password,
        phoneNumber: phoneNumber || null,
        birthDate: birthDate || null,
        gender: gender || null,
      };

      await API.post('/auth/register', userData);
      Alert.alert('Success', 'Account created successfully. Please login.');
      navigation.navigate('Login');
    } catch (err) {
      Alert.alert('Signup Failed', err.response?.data?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.signupContainer}>
        <View style={styles.signupForm}>
          <Text style={styles.title}>Sign Up</Text>

          <TextInput
            style={styles.input}
            placeholder="Full Name *"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={fullName}
            onChangeText={setFullName}
          />

          <TextInput
            style={styles.input}
            placeholder="Username *"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            style={styles.input}
            placeholder="Email *"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            textContentType="emailAddress"
          />

          {/* Password */}
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Password *"
              placeholderTextColor={PLACEHOLDER_COLOR}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <View style={styles.passwordIcons}>
              {password.length > 0 && isPasswordValid(password) && (
                <Text style={styles.validCheck}>✓</Text>
              )}
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye' : 'eye-off'}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>
          </View>

          {password.length > 0 && (
            <Text
              style={[
                styles.validationText,
                { color: isPasswordValid(password) ? 'green' : '#6B7280' },
              ]}
            >
              Password must be at least 6 characters, include 1 uppercase letter and 1 number
            </Text>
          )}

          {/* Confirm Password */}
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Confirm Password *"
              placeholderTextColor={PLACEHOLDER_COLOR}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
            />
            <View style={styles.passwordIcons}>
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? 'eye' : 'eye-off'}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Phone Number (Optional)"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          <TextInput
            style={styles.input}
            placeholder="Birth Date (Optional) - YYYY-MM-DD"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={birthDate}
            onChangeText={setBirthDate}
          />

          <TextInput
            style={styles.input}
            placeholder="Gender (Optional)"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={gender}
            onChangeText={setGender}
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Already have an account? Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1 },

  signupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#315265ff',
    minHeight: '100%',
  },

  signupForm: {
    marginTop: 60,
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 15,
    width: '100%',
    maxWidth: 420,
    elevation: 10,
  },

  title: {
    textAlign: 'center',
    marginBottom: 25,
    fontSize: 26,
    color: '#2c3e50',
    fontWeight: 'bold',
  },

  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 15,
    color: INPUT_TEXT_COLOR,
    backgroundColor: INPUT_BG_COLOR,
  },

  validationText: {
    fontSize: 13,
    marginBottom: 10,
  },

  validCheck: {
    color: 'green',
    fontWeight: 'bold',
    marginRight: 8,
  },

  button: {
    width: '100%',
    padding: 12,
    backgroundColor: '#3498db',
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  buttonDisabled: {
    backgroundColor: '#ccc',
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  loginLink: {
    width: '100%',
    padding: 12,
    marginTop: 15,
    backgroundColor: '#8e44ad',
    color: '#fff',
    textAlign: 'center',
    borderRadius: 8,
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },

  passwordIcons: {
    position: 'absolute',
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default SignupScreen;
