import { useEffect, useState, Fragment } from 'react';
import { StatusBar, useColorScheme, View, Image } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { Intro } from './pages/intro/Intro';
import { Login } from './pages/login/Login';
import OtpVerification from './pages/login/verification/OtpVerification';
import { OtpVerified } from './pages/login/verification/OtpVerified';
import { Home } from './pages/home/Home';
import { ForgotPassword } from './pages/login/forgotPassword/ForgotPassword';
import { NewPassword } from './pages/login/newPassword/NewPassword';
import { Chat } from './pages/chats/Chat';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from './redux/selector/authSelector';
import { authActions } from './redux/slice/auth/authSlice';
import ScanTaskScreen from './pages/scan/ScanTask';
import { ScannedTask } from './pages/scan/ScannedTask';
import { Profile } from './pages/profile/Profile';
import { Tools } from './pages/tools/Tools';
const Stack = createNativeStackNavigator();

export default function AppContainer() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const theme = useColorScheme();
  const authData = useSelector(authSelector);
  const dispatch = useDispatch();
  const checkAuthStatus = async () => {
    setTimeout(async () => {
      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (!refreshToken) {
          setIsLoggedIn(false);
          setIsLoading(false);
          return;
        }
        dispatch(authActions?.refresh_login({ token: refreshToken }));
        console.log('refresh called');
      } catch (error) {
        setIsLoggedIn(false);
        await AsyncStorage.removeItem('refreshToken');
      }
    }, 1500);
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);


  useEffect(() => {
    try {
      if (authData && authData?.data?.data && authData?.data?.isRefreshLogin && authData?.data?.message) {
        if (authData?.data?.status) {
          setIsLoggedIn(true);
          if (authData.data?.data?.refreshToken) {
            AsyncStorage.setItem('refreshToken', authData.data.data.refreshToken);
            setIsLoading(false);
          }
        }
        else {
          setIsLoggedIn(false);
          AsyncStorage.removeItem('refreshToken');
          setIsLoading(false);
        }
      } else if (authData?.message?.status === false) {
        setIsLoggedIn(false);
        AsyncStorage.removeItem('refreshToken');
        setIsLoading(false);
      }
    }
    catch {
      setIsLoading(false);
    }

  }, [authData, dispatch]);
  if (isLoading) {
    return (
      <View style={{ flex: 1 }}>
        <Image source={require('./assets/gif/launch_screen.gif')} />
      </View>
    );
  }

  return (
    <Fragment>
      <NavigationContainer>
        <StatusBar backgroundColor={theme === 'dark' ? '#000' : '#fff'} barStyle={theme === 'light' ? 'dark-content' : 'light-content'} />
        <Stack.Navigator initialRouteName={isLoggedIn ? 'root' : 'intro'} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          {isLoggedIn ?
            <Fragment>
              <Stack.Screen name="root">
                {(props) => <Home {...props} setIsLoggedIn={setIsLoggedIn} />}
              </Stack.Screen>
              <Stack.Screen name="profile" component={Profile} />
              <Stack.Screen name="tools" component={Tools} />
              <Stack.Screen name="intro" component={Intro} />
              <Stack.Screen name="chats" component={Chat} />
              <Stack.Screen name="scanTask" component={ScanTaskScreen} />
              <Stack.Screen name="scannedTask" component={ScannedTask} />
            </Fragment>
            :
            <Fragment>
              <Stack.Screen name="intro" component={Intro} />
              <Stack.Screen name="login" component={Login} />
              <Stack.Screen name="otpVerification" component={OtpVerification} />
              <Stack.Screen name="otpVerified" component={OtpVerified} />
              <Stack.Screen name="forgotPassword" component={ForgotPassword} />
              <Stack.Screen name="newPassword" component={NewPassword} />
              <Stack.Screen name="chats" component={Chat} />
              <Stack.Screen name="scanTask" component={ScanTaskScreen} />
              <Stack.Screen name="scannedTask" component={ScannedTask} />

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
