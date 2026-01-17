import React, { useContext } from 'react';
import { View, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, AuthContext } from './config/AuthContext';

// Auth Screens
import LoginScreen from './auth/LoginScreen';
import SignupScreen from './auth/SignupScreen';
import ForgotPasswordScreen from './auth/ForgotPasswordScreen';

// App Screens
import Dashboard from './components/Dashboard';
import CreateSoccerPredictionScreen from './components/CreateSoccerPredictionScreen';
import SoccerPredictionScreen from './components/SoccerPredictionScreen';
import NumbersPredictionScreen from './components/NumbersPredictionScreen';
import CreateNumberPredictionScreen from './components/CreateNumberPredictionScreen';
import CreateCodePredictionScreen from './components/CreateCodePredictionScreen';
import CodePredictionScreen from './components/CodePreditionScreen';



import ProfileScreen from './components/ProfileScreen';
//import PostMenuScreen from './components/PostMenuScreen';


// Header & Footer
import Header from './components/Header';
import Footer from './components/Footer';

const Stack = createNativeStackNavigator();

// Layout wrapper with Header and Footer
const AppLayout = ({ children }) => (
  <View style={{ flex: 1 }}>
    <Header /> {/* Top Header */}
    <ScrollView style={{ flex: 1, backgroundColor: '#0b0b0b' }}>
      {children}
    </ScrollView>
    <Footer /> {/* Bottom Footer */}
  </View>
);

const AppNavigator = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </>
      ) : (
        <>
          {/* Screens wrapped with Header & Footer */}
          <Stack.Screen name="Dashboard">
            {props => (
              <AppLayout>
                <Dashboard {...props} />
              </AppLayout>
            )}
          </Stack.Screen>

          <Stack.Screen name="Profile">
            {props => (
              <AppLayout>
                <ProfileScreen {...props} />
              </AppLayout>
            )}
          </Stack.Screen>

          <Stack.Screen name="CreatePrediction">
            {props => (
              <AppLayout>
                <CreateSoccerPredictionScreen {...props} />
              </AppLayout>
            )}
          </Stack.Screen>

          <Stack.Screen name="SoccerPrediction">
            {props => (
              <AppLayout>
                <SoccerPredictionScreen {...props} />
              </AppLayout>
            )}
          </Stack.Screen>

          <Stack.Screen name="NumberPrediction">
            {props => (
              <AppLayout>
                <NumbersPredictionScreen {...props} />
              </AppLayout>
            )}
          </Stack.Screen>

          <Stack.Screen name="CreateNumberPrediction">
            {props => (
              <AppLayout>
                <CreateNumberPredictionScreen {...props} />
              </AppLayout>
            )}
          </Stack.Screen>

       
          <Stack.Screen name="CreateCode">
            {props => (
              <AppLayout>
                <CreateCodePredictionScreen {...props} />
              </AppLayout>
            )} 
          </Stack.Screen>

          
          <Stack.Screen name="ViewCode">
            {props => (
              <AppLayout>
                <CodePredictionScreen {...props} />
              </AppLayout>
            )} 
          </Stack.Screen>

      

        </>
      )}
    </Stack.Navigator>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
