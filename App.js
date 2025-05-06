import { useEffect, useState, useCallback, Fragment } from 'react';
import { StatusBar, View, Text, Image } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { Intro } from './pages/intro/Intro';
import { Login } from './pages/login/Login';
import OtpVerification from './pages/login/verification/OtpVerification';
import { OtpVerified } from './pages/login/verification/OtpVerified';
import { Home } from './pages/home/Home';
import { Animations } from './components/animations/Animations';

const Stack = createNativeStackNavigator();
const API = {
  refresh: 'http://3.110.50.120:5000/api/user/refresh-login',
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // Check authentication status on app start
  const checkAuthStatus = useCallback(async () => {
    setTimeout(async () => {
      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (!refreshToken) {
          setIsLoggedIn(false);
          setIsLoading(false);
          return;
        }

        // Verify the token with backend
        const response = await axios.post(API.refresh, { token: refreshToken });
        if (response.data?.status) {
          setIsLoggedIn(true);
          // Store new refresh token if the API returns one
          if (response.data?.data?.refreshToken) {
            await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
          }
        } else {
          setIsLoggedIn(false);
          await AsyncStorage.removeItem('refreshToken');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsLoggedIn(false);
        await AsyncStorage.removeItem('refreshToken');
      } finally {
        setIsLoading(false);
      }
    }, 4000);
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  if (isLoading) {
    return (
      <View style={{ backgroundColor: "#fff", flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
        <Animations.scale style={{justifyContent:"center",alignItems:"center",gap:16}}>
          <Image source={require('./assets/logo/brand_logo_static.png')} />
          <Text style={{ color: "#FF7F23", fontFamily: "Lexend-Bold", fontSize: 24 }}>AI HOMEWORK</Text>
        </Animations.scale>
      </View>
    );
  }

  return (
    <Fragment>
      <NavigationContainer>
        <StatusBar backgroundColor={'#ff7f23'} barStyle={'dark-content'} />
        <Stack.Navigator initialRouteName={isLoggedIn ? "root" : "intro"} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          {isLoggedIn ?
            <Fragment>
              <Stack.Screen name="root">
                {(props) => <Home {...props} setIsLoggedIn={setIsLoggedIn} />}
              </Stack.Screen>
              <Stack.Screen name="intro" component={Intro} />
            </Fragment>
            :
            <Fragment>
              <Stack.Screen name="intro" component={Intro} />
              <Stack.Screen name="login" component={Login} />
              <Stack.Screen name="otpVerification" component={OtpVerification} />
              <Stack.Screen name="otpVerified" component={OtpVerified} />
              <Stack.Screen name="root">
                {(props) => <Home {...props} setIsLoggedIn={setIsLoggedIn} />}
              </Stack.Screen>
            </Fragment>}
        </Stack.Navigator>
      </NavigationContainer>
      <Toast />
    </Fragment>
  );
}

const PublicRouting = () => (
  <Stack.Navigator initialRouteName="intro" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="intro" component={Intro} />
    <Stack.Screen name="login" component={Login} />
    <Stack.Screen name="otpVerification" component={OtpVerification} />
    <Stack.Screen name="otpVerified" component={OtpVerified} />
  </Stack.Navigator>
);

const ProtectedRouting = ({ setIsLoggedIn }) => (
  <Stack.Navigator initialRouteName="root" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="root">
      {(props) => <Home {...props} setIsLoggedIn={setIsLoggedIn} />}
    </Stack.Screen>
  </Stack.Navigator>
);
