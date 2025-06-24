import { useEffect, useState, Fragment } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  Dimensions,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import { createNavigationContainerRef } from '@react-navigation/native';
import { useColorScheme } from 'react-native';

import { Intro } from './pages/intro/Intro';
import { Login } from './pages/login/Login';
import OtpVerification from './pages/login/verification/OtpVerification';
import { OtpVerified } from './pages/login/verification/OtpVerified';
import { Home } from './pages/home/Home';
import { ForgotPassword } from './pages/login/forgotPassword/ForgotPassword';
import { NewPassword } from './pages/login/newPassword/NewPassword';
import { Chat } from './pages/chats/Chat';
import ScanTaskScreen from './pages/scan/ScanTask';
import { ScannedTask } from './pages/scan/ScannedTask';
import { Profile } from './pages/profile/Profile';
import { Tools } from './pages/tools/Tools';

import { authSelector } from './redux/selector/authSelector';
import { authActions } from './redux/slice/auth/authSlice';
import { themeSelector } from './redux/selector/theme/themeSelector';
import { ThemeActions } from './redux/slice/theme/themeSlice';
import { Animations } from './components/animations/Animations';
import { SaveChat } from './pages/chats/save/SaveChat';

export const navigationRef = createNavigationContainerRef();
const Stack = createNativeStackNavigator();
const THEME_KEY = 'APP_THEME_MODE';

export default function AppContainer() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelected, setIsSelected] = useState('root');
  const dispatch = useDispatch();

  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const authData = useSelector(authSelector);
  const systemScheme = useColorScheme();

  // Load saved theme on first load
  useEffect(() => {
    const loadThemeFromStorage = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem(THEME_KEY);
        if (storedTheme === 'dark') {
          dispatch(ThemeActions.setDarkMode());
        } else if (storedTheme === 'light') {
          dispatch(ThemeActions.setLightMode());
        } else {
          dispatch(
            systemScheme === 'dark'
              ? ThemeActions.setDarkMode()
              : ThemeActions.setLightMode()
          );
        }
      } catch (e) {
        console.log('Theme load failed:', e);
      }
    };
    loadThemeFromStorage();
  }, [dispatch, systemScheme]);

  // Save current theme to storage whenever it changes
  useEffect(() => {
    const saveTheme = async () => {
      try {
        if (themeMode) {
          await AsyncStorage.setItem(THEME_KEY, themeMode);
        }
      } catch (e) {
        console.log('Error saving theme:', e);
      }
    };
    saveTheme();
  }, [themeMode]);

  const handleNavigation = (screen) => {
    setIsSelected(screen);
    navigationRef?.current?.navigate(screen);
  };
  const checkAuthStatus = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      console.log('Fetched token in AppContainer:', refreshToken);

      if (!refreshToken) {
        setTimeout(() => {
          setIsLoggedIn(false);
          setIsLoading(false);
        }, 4210);
        return;
      }
      dispatch(authActions?.refresh_login({ token: refreshToken }));
      setTimeout(() => {
        setIsLoading(false);
      }, 4210);
    } catch (error) {
      //console.error('Error retrieving token:', error);
      setIsLoggedIn(false);
      await AsyncStorage.removeItem('refreshToken');
      setIsLoading(false);
    }
  };


  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    try {
      if (!authData?.isFetching) {
        if (authData?.data?.status) {
          setIsLoggedIn(true);
          if (authData.data?.data?.refreshToken) {
            AsyncStorage.setItem('refreshToken', authData.data.data.refreshToken);
          } else {
            setIsLoggedIn(false);
            AsyncStorage.removeItem('refreshToken');
          }
        } else {
          setIsLoggedIn(false);
          AsyncStorage.removeItem('refreshToken');
        }
        // setIsLoading(false);
      }
    } catch {
      setIsLoading(false);
    }
  }, [authData]);

  useEffect(() => {
    if (isLoggedIn && navigationRef.isReady()) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: 'root' }],
      });
    }
  }, [isLoggedIn]);

  if (isLoading) {
    return (
      <View style={{ flex: 1 }}>
        <StatusBar backgroundColor="#FF7F23" barStyle="light-content" translucent={true} />
        <Image
          source={require('./assets/gif/launch_screen.gif')}
          style={{
            flex: 1,
            width: '100%',
            height: '100%',
          }}
          resizeMode="stretch"
        />

      </View>
    );
  }

  return (
    <Fragment>
      <NavigationContainer
        ref={navigationRef}
        onStateChange={() => {
          const currentRoute = navigationRef.current?.getCurrentRoute();
          if (currentRoute) {
            setIsSelected(currentRoute.name === 'chats' ? 'root' : currentRoute.name);
          }
        }}
      >
        <Stack.Navigator
          screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
        >
          {isLoggedIn ? (
            <Fragment>
              <Stack.Screen name="root" component={Home} />
              <Stack.Screen name="profile" component={Profile} />
              <Stack.Screen name="tools" component={Tools} />
              <Stack.Screen name="chats" component={Chat} />
              <Stack.Screen name="scanTask" component={ScanTaskScreen} />
              <Stack.Screen name="scannedTask" component={ScannedTask} />
              <Stack.Screen name="saveChat" component={SaveChat} options={{ animation: 'slide_from_bottom',animationDuration:250,animationTypeForReplace:'push' }} />
            </Fragment>
          ) : (
            <Fragment>
              <Stack.Screen name="intro" component={Intro} />
              <Stack.Screen name="login" component={Login} />
              <Stack.Screen name="otpVerification" component={OtpVerification} />
              <Stack.Screen name="otpVerified" component={OtpVerified} />
              <Stack.Screen name="forgotPassword" component={ForgotPassword} />
              <Stack.Screen name="newPassword" component={NewPassword} />
            </Fragment>
          )}
        </Stack.Navigator>
      </NavigationContainer>

      {(isLoggedIn && PROTECTED_TAB_BAR_SCREENS.includes(isSelected)) && (
        <BottomTabBar
          isSelected={isSelected}
          handleNavigation={handleNavigation}
          isDark={isDark}
        />
      )}

      <Toast />
    </Fragment>
  );
}

const PROTECTED_TAB_BAR_SCREENS = ['root', 'chats', 'tools', 'profile'];

const BOTTOM_NAV_DATA = [
  {
    active: require('./assets/icons/library.png'),
    darkInactive: require('./assets/icons/library_dark_inactive.png'),
    inactive: require('./assets/icons/library_inactive.png'),
    text: 'Library',
    screen: '',
  },
  {
    active: require('./assets/icons/tools.png'),
    darkInactive: require('./assets/icons/tools_dark_inactive.png'),
    inactive: require('./assets/icons/tools_inactive.png'),
    text: 'Tools',
    screen: 'tools',
  },
  {
    active: require('./assets/icons/scan_icon.png'),
    dark: require('./assets/icons/scan_icon_dark.png'),
    darkInactive: require('./assets/icons/scan_icon_inactive.png'),
    inactive: require('./assets/icons/scan_icon_inactive.png'),
    text: 'Scan & Solve',
    screen: 'root',
  },
  {
    active: require('./assets/icons/tutor.png'),
    darkInactive: require('./assets/icons/tutor_dark_inactive.png'),
    inactive: require('./assets/icons/tutor_inactive.png'),
    text: 'Tutors',
    screen: '',
  },
  {
    active: require('./assets/icons/profile.png'),
    darkInactive: require('./assets/icons/profile_dark_inactive.png'),
    inactive: require('./assets/icons/profile_inactive.png'),
    text: 'Profile',
    screen: 'profile',
  },
];

const BottomTabBar = ({ isSelected = 'root', handleNavigation, isDark }) => {
  return (
    <View
      style={[styles.bottomBarContainer, isDark && styles.bottomBarContainerDark]}
    >
      {BOTTOM_NAV_DATA.map((elem, index) => (
        <TouchableOpacity
          key={index}
          style={styles.bottomBarItem}
          disabled={!elem?.screen}
          onPress={() => handleNavigation(elem.screen)}
        >
          <View style={styles.bottomBarIconContainer}>
            <Animations.scale key={isSelected} duration={500} fromValue={1} toValue={isSelected === elem?.screen ? 1.2 : 1}>
              <Image
                source={
                  (isSelected === elem?.screen) ?
                    (isDark && elem?.dark) ? elem?.dark : elem?.active :
                    (isDark && elem?.darkInactive) ? elem?.darkInactive : elem?.inactive
                }
                style={[
                  styles.bottomBarIcon,
                ]}
              />
            </Animations.scale>
          </View>
          <Text
            style={[
              styles.bottomBarText,
              isSelected === elem?.screen && {
                color: isDark ? '#fff' : '#252538',
              },
            ]}
            numberOfLines={1}
          >
            {elem.text}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    elevation: 5,
    borderTopColor: '#ccc',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'flex-end',
    // height:76,
  },
  bottomBarContainerDark: {
    backgroundColor: '#2F2F3F',
  },
  bottomBarItem: {
    width: Dimensions.get('window').width / 5,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  bottomBarIconContainer: { width: 25, height: 25 },
  bottomBarIcon: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  bottomBarText: {
    fontFamily: 'Lexend-Light',
    fontSize: 12,
    color: '#919199',
    textAlign: 'center',
  },
});
