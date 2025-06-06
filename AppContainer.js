import { useEffect, useState, Fragment } from 'react';
import { StatusBar, useColorScheme, View, Image, TouchableOpacity, Text, Dimensions, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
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
import { createNavigationContainerRef } from '@react-navigation/native';
export const navigationRef = createNavigationContainerRef();
const Stack = createNativeStackNavigator();
export default function AppContainer() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelected, setIsSelected] = useState('root');
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const authData = useSelector(authSelector);
  const dispatch = useDispatch();
  const handleNavigation = (screen) => {
    setIsSelected(screen);
    navigationRef?.current?.navigate(screen);
  };
  const checkAuthStatus = async () => {
    setTimeout(async () => {
      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        console.log(`refreshToken :${refreshToken}`);
        if (!refreshToken) {
          setIsLoggedIn(false);
          setIsLoading(false);
          return;
        }
        dispatch(authActions?.refresh_login({ token: refreshToken }));
      } catch (error) {
        setIsLoggedIn(false);
        await AsyncStorage.removeItem('refreshToken');
        setIsLoading(false);
      }
    }, 1500);
  };
  useEffect(() => {
    checkAuthStatus();
  }, []);
  useEffect(() => {
    try {
      console.log(authData);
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
        setIsLoading(false);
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
      // eslint-disable-next-line react-native/no-inline-styles
      <View style={{ flex: 1 }}>
        <Image source={require('./assets/gif/launch_screen.gif')} />
      </View>
    );
  }
  return (
    <Fragment>
      <NavigationContainer ref={navigationRef}
        onStateChange={() => {
          const currentRoute = navigationRef.current?.getCurrentRoute();
          if (currentRoute) {
            setIsSelected(currentRoute.name === 'chats' ? 'root' : currentRoute.name);
          }
        }}
      >
        <StatusBar
          backgroundColor={isDark ? '#000' : '#fff'}
          barStyle={isDark ? 'light-content' : 'dark-content'}
        />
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
      {(isLoggedIn && PROTECTED_TAB_BAR_SCREENS?.includes(isSelected)) && (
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
const PROTECTED_TAB_BAR_SCREENS = ['root', 'chats', 'tools'];
const BOTTOM_NAV_DATA = [
  { active: require('./assets/icons/library.png'), inactive: require('./assets/icons/library_inactive.png'), text: 'Library', screen: '' },
  { active: require('./assets/icons/tools.png'), inactive: require('./assets/icons/tools_inactive.png'), text: 'Tools', screen: 'tools' },
  { active: require('./assets/icons/scan_icon.png'), inactive: require('./assets/icons/scan_icon_inactive.png'), text: 'Scan & Solve', screen: 'root' },
  { active: require('./assets/icons/tutor.png'), inactive: require('./assets/icons/tutor_inactive.png'), text: 'Tutors', screen: '' },
  { active: require('./assets/icons/profile.png'), inactive: require('./assets/icons/profile_inactive.png'), text: 'Profile', screen: '' },
];
const BottomTabBar = ({ isSelected = 'root', handleNavigation, isDark }) => {
  useEffect(() => {
    console.log(`isSelected : ${isSelected}`);
  }, [isSelected]);
  return (
    <View style={[styles.bottomBarContainer, isDark && styles.bottomBarContainerDark]}>
      {BOTTOM_NAV_DATA.map((elem, index) => (
        <TouchableOpacity
          key={index}
          style={styles.bottomBarItem}
          disabled={!elem?.screen}
          onPress={() => handleNavigation(elem.screen)}
        >
          <View style={styles.bottomBarIconContainer}>
            <Image
              source={(isSelected === elem?.screen) ? elem?.active : elem?.inactive}
              style={[
                styles.bottomBarIcon,
                { transform: [{ scale: isSelected === elem?.screen ? 1.2 : 1 }] },
              ]}
            />
          </View>
          <Text
            style={[
              styles.bottomBarText,
              // eslint-disable-next-line react-native/no-inline-styles
              isSelected === elem?.screen && { color: isDark ? '#fff' : '#FF7F23' },
              isDark && isSelected === elem?.screen && styles.bottomBarTextActiveSelected,
            ]}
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
    backgroundColor: '#ffffff',
    borderTopColor: '#ccc',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'flex-end',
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
  bottomBarText: { fontFamily: 'Lexend', fontSize: 12, color: '#595963' },
  bottomBarTextActiveSelected: {
    color: '#FF7F23',
  },
});
