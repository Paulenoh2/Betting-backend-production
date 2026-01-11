import React, { useState } from 'react';
import { 
  View, 
  TextInput, 
  Button, 
  StyleSheet, 
  Alert, 
  TouchableOpacity, 
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import API from '../config/API';

export default function ResetPasswordScreen({ navigation }) {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');

  const handleReset = async () => {
    if (!token || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await API.post('/auth/reset-password', { token, password });
      Alert.alert('Success', 'Password reset successfully');
      navigation.navigate('Login');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || err.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Back Button - Made more prominent */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={28} color="#007AFF" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>Enter your reset token and new password</Text>
          
          <TextInput
            placeholder="Reset Token"
            placeholderTextColor="#999"
            style={styles.input}
            value={token}
            onChangeText={setToken}
          />
          <TextInput
            placeholder="New Password"
            placeholderTextColor="#999"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          
          <View style={styles.buttonContainer}>
            <Button 
              title="Reset Password" 
              onPress={handleReset} 
              color="#007AFF"
            />
          </View>

          {/* Alternative back option */}
          <TouchableOpacity 
            style={styles.textBackButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.textBack}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5' 
  },
  scrollContainer: { 
    flexGrow: 1, 
    padding: 20 
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#341a84ff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    width: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 18,
    marginLeft: 8,
    fontWeight: '600',
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ddd',
    marginVertical: 10, 
    padding: 15, 
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  buttonContainer: {
    marginTop: 20,
    marginBottom: 15,
  },
  textBackButton: {
    alignItems: 'center',
    padding: 10,
  },
  textBack: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
});