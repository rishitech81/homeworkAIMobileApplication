/* eslint-disable react-native/no-inline-styles */
import { useEffect, useState, Fragment } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  Dimensions,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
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
import { PersonalDetails } from './pages/profile/personalDetails/PersonalDetails';
import { EditProfile } from './pages/profile/editProfile/EditProfile';
import { ChangePassword } from './pages/login/changePassword/ChangePassword';
import { SubjectAdd } from './pages/chats/save/subjectInfo/subject/add/SubjectAdd';
import { ChapterAdd } from './pages/chats/save/subjectInfo/chapter/add/ChapterAdd';
import { ChatSaved } from './pages/chats/saved/Saved';
import { Library } from './pages/library/Library';
import { LibraryChapter } from './pages/library/chapter/LibraryChapter';
import { LibraryNotes } from './pages/library/chapter/notes/LibraryNotes';
import { NoteDetails } from './pages/library/chapter/notes/details/NoteDetails';
import { Plans } from './pages/subscription/plans/Plans';
import { ConfirmPlan } from './pages/subscription/confirmPlan/ConfirmPlan';
import { PaymentSuccess } from './pages/subscription/payment/PaymentSuccess';
import { responsiveStyleWrapper } from './components/responsive/responsiveStyleWrapper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TermsAndCondition } from './pages/static/TermsAndCondition';
import { PrivacyPolicy } from './pages/static/PrivacyPolicy';
import { HelpAndSupport } from './pages/static/HelpAndSupport';
import { Faq } from './pages/static/Faq';
import { MessageBox } from './components/MessageBox';
import { ChatProvider } from './components/ChatContext';
import { MyPlan } from './pages/subscription/myPlan/MyPlan';
import { Tutors } from './pages/tutors/Tutors';
import { Trial } from './pages/subscription/trial/Trial';
import { subscriptionActions } from './redux/slice/subscription/subscriptionSlice';
import { subscriptionSelector } from './redux/selector/subscription/subscriptionSelector';

export const navigationRef = createNavigationContainerRef();
const Stack = createNativeStackNavigator();
const THEME_KEY = 'APP_THEME_MODE';
export default function AppContainer() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelected, setIsSelected] = useState('root');
  const [orgSelected, setOrgSelected] = useState('root');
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
      setIsLoggedIn(false);
      await AsyncStorage.removeItem('refreshToken');
      setIsLoading(false);
    }
  };


  useEffect(() => {
    checkAuthStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  if (isLoading) {
    return (
      <View style={{ flex: 1 }}>
        <StatusBar backgroundColor="#FF7F23" barStyle="light-content" translucent={true} />
        <Image
          source={require('./assets/gif/launch_screen.gif')}
          style={{
            width: '100%',
            height: '100%',
          }}
          resizeMode="cover"
        />

      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ChatProvider>
        <NavigationContainer
          ref={navigationRef}
          onStateChange={() => {
            const currentRoute = navigationRef.current?.getCurrentRoute();
            if (currentRoute) {
              setIsSelected(currentRoute.name === 'chats' ? 'chats' : currentRoute.name);
              setOrgSelected(currentRoute.name);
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
                <Stack.Screen name="tutors" component={Tutors} />
                <Stack.Screen name="chats" component={Chat} />
                <Stack.Screen name="scanTask" component={ScanTaskScreen} />
                <Stack.Screen name="scannedTask" component={ScannedTask} />
                <Stack.Screen name="saveChat" component={SaveChat} />
                <Stack.Screen name="personalDetails" component={PersonalDetails} />
                <Stack.Screen name="editProfile" component={EditProfile} />
                <Stack.Screen name="changePassword" component={ChangePassword} />
                <Stack.Screen name="subjectAdd" component={SubjectAdd} />
                <Stack.Screen name="chapterAdd" component={ChapterAdd} />
                <Stack.Screen name="chatSaved" component={ChatSaved} options={{ animation: 'slide_from_bottom', animationDuration: 250, animationTypeForReplace: 'push' }} />
                <Stack.Screen name="library" component={Library} options={{ animation: 'slide_from_left' }} />
                <Stack.Screen name="libraryChapter" component={LibraryChapter} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="libraryNotes" component={LibraryNotes} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="libraryNoteDetails" component={NoteDetails} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="plans" component={Plans} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="confirmPlan" component={ConfirmPlan} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="paymentSuccess" component={PaymentSuccess} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="termsAndCondition" component={TermsAndCondition} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="privacyPolicy" component={PrivacyPolicy} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="helpAndSupport" component={HelpAndSupport} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="faq" component={Faq} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="myPlan" component={MyPlan} options={{ animation: 'slide_from_right' }} />
              </Fragment>
            ) : (
              <Fragment>
                <Stack.Screen name="intro" component={Intro} />
                <Stack.Screen name="login" component={Login} />
                <Stack.Screen name="otpVerification" component={OtpVerification} />
                <Stack.Screen name="otpVerified" component={OtpVerified} />
                <Stack.Screen name="forgotPassword" component={ForgotPassword} />
                <Stack.Screen name="newPassword" component={NewPassword} />
                <Stack.Screen name="termsAndCondition" component={TermsAndCondition} options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="privacyPolicy" component={PrivacyPolicy} options={{ animation: 'slide_from_right' }} />
              </Fragment>
            )}
          </Stack.Navigator>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.select({
              ios: 0,
              android: 60, // Adjust this value as needed
            })}
          >
            {(isLoggedIn && PROTECTED_TAB_BAR_SCREENS.includes(isSelected)) && (
              <Fragment key={navigationRef.current?.getCurrentRoute().name}>
                {
                  (orgSelected === 'root' || orgSelected === 'chats') &&
                  <MessageBox navigation={navigationRef} isOnlyChat={orgSelected === 'chats' ? true : false} />
                }
                <BottomTabBar
                  isSelected={isSelected}
                  handleNavigation={handleNavigation}
                  isDark={isDark}
                />
              </Fragment>
            )}
          </KeyboardAvoidingView>
        </NavigationContainer>
        <Toast />
      </ChatProvider>
    </SafeAreaProvider>
  );
}

const PROTECTED_TAB_BAR_SCREENS = ['root', 'chats', 'tools', 'profile', 'library'];

const BOTTOM_NAV_DATA = [
  {
    active: require('./assets/icons/library.png'),
    darkInactive: require('./assets/icons/library_dark_inactive.png'),
    inactive: require('./assets/icons/library_inactive.png'),
    text: 'Library',
    screen: 'library',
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
  const authData = useSelector(authSelector);
  const [chatLimitModal, setChatLimitModal] = useState({ 'status': false, 'message': '' });
  const dispatch = useDispatch();
  const subscriptionData = useSelector(subscriptionSelector);
  useEffect(() => {
    dispatch(subscriptionActions.activePlan());
    return () => dispatch(subscriptionActions.reset());
  }, [dispatch]);
  const onToolsClick = (screen) => {
    if (!subscriptionData?.data?.data?.type) {
      setChatLimitModal({ 'status': true, 'message': 'You need to be a Subscribed user to use these features' });
    } else {
      setChatLimitModal({ 'status': false, 'message': '' });
      handleNavigation(screen);
    }
  };
  return (
    <Fragment>
      <View
        style={[styles.bottomBarContainer, isDark && styles.bottomBarContainerDark]}
      >
        {BOTTOM_NAV_DATA.map((elem, index) => (
          <TouchableOpacity
            key={index}
            style={styles.bottomBarItem}
            disabled={!elem?.screen}
            onPress={() => {
              if (elem?.screen === 'tools') {
                onToolsClick(elem.screen);
              } else {
                handleNavigation(elem.screen);
              }
            }}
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
      <Trial notRedirected={true} open={chatLimitModal?.status} line1={chatLimitModal?.message} onClose={() => setChatLimitModal({ 'status': false, 'message': '' })} />
    </Fragment>
  );
};

const styles = responsiveStyleWrapper({
  bottomBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    position: 'absolute',
    bottom: 40,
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
  bottomBarText: {
    fontFamily: 'Lexend-Light',
    fontSize: 12,
    color: '#919199',
    textAlign: 'center',
  },
});
