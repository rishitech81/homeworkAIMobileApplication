import { Dimensions, Image, Keyboard, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useEffect, useState } from 'react';
import IonIcon from 'react-native-vector-icons/FontAwesome';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import axiosClient from '../../api/axiosClient';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from '../../redux/selector/authSelector';
import { authActions } from '../../redux/slice/auth/authSlice';
import ImageCropPicker from 'react-native-image-crop-picker';

const { width } = Dimensions.get('window');

export const Home = ({ navigation, setIsLoggedIn }) => {
  const [isSelected, setIsSelected] = useState('');
  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const [isFocus, setIsFocus] = useState(false);
  const authData = useSelector(authSelector);
  const [value, setValue] = useState('');
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      dispatch(authActions.reset());
      await AsyncStorage.removeItem('refreshToken');
      setIsLoggedIn(false);
      GoogleSignin?.signOut();
      navigation?.navigate('intro');
    } catch (error) {
      console.log('Logout failed:', error);
    }
  };

  useEffect(() => {
    if (authData?.data?.data?.accessToken) {
      axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
      console.log('token added....');
    }
  }, [authData]);

  useEffect(() => {
    setValue('');
  }, []);

  const handleNavigation = (screen, subject) => {
    if (authData?.data?.data?.accessToken) {
      axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
    }
    navigation?.navigate(screen, { initialSelectedSubject: subject ?? '' });
  };
  const openGallery = () => {
    ImageCropPicker.openPicker({
      mediaType: 'photo',
      cropping: false,
    })
      .then(image => {
        const imagePath = Platform.OS === 'android' ? image.path : image.sourceURL || image.path;
        navigation?.navigate('chats', { 'initialMessage': 'Solve this problem for me', 'initialImage': imagePath });
      })
      .catch(error => {
        if (error.code !== 'E_PICKER_CANCELLED') {
          console.error('Gallery access error:', error);
        }
      });
  };

  return (
    <MainWrapper isDark={isDark} style={styles.main}>
      <View style={styles?.flexFullAndBetween}>
        <ScrollView contentContainerStyle={styles?.scrollViewContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.headerContainer}>
            <TouchableOpacity onPress={handleLogout} style={[styles.logOutButton, isDark && styles.logOutButtonDark]}>
              <IonIcon name="sign-out" color={'#fff'} size={18} style={styles.logOutIcon} />
            </TouchableOpacity>
            <View style={styles.langAndCoinContainer}>
              <TouchableOpacity style={[styles.langButton, isDark && styles.logOutButtonDark]}>
                <Text style={[styles.langText, isDark && styles.langTextDark]}>EN</Text>
                <Image source={require('../../assets/icons/bottom_arrow.png')} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.coinButton, isDark && styles.logOutButtonDark]}>
                <Image style={{ height: 15, width: 15 }} source={require('../../assets/icons/coin.png')} />
                <Text style={[styles.langText, isDark && styles.langTextDark]}>100</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.container}>
            <Text style={[styles.welcomeText, isDark && styles.langTextDark]}>Welcome</Text>
            <View style={styles.helpTextContainer}>
              <Text style={[styles.helpText, isDark && styles.langTextDark]}>How may I Help You today?</Text>
            </View>
            <View style={styles.scanMain}>
              <TouchableOpacity onPress={() => navigation.navigate('scanTask')} style={styles.scanContainer}>
                <Image source={require('../../assets/icons/scan.png')} style={styles.scanImg} resizeMode="contain" />
              </TouchableOpacity>
            </View>
            <Text style={[styles.scanHereText, isDark && styles.textWhite]}>Scan Here</Text>

            <Text style={[styles.orText, isDark && styles.textWhite]}>Or</Text>
            <View style={styles.subjectContainer}>
              {['Chemistry', 'Physics', 'Accounting', 'Programming'].map((elem, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleNavigation('scanTask', elem)}
                  style={[styles.subjectChip, isDark && styles.subjectChipDark]}
                >
                  <Text style={[styles.subjectChipText, isDark && styles.subjectChipTextDark]}>{elem}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
        <View style={[styles.inputMain, isDark && styles.inputMainDark]}>
          <View style={[styles.inputContainer]}>
            <TextInput
              style={[styles.inputBox, isDark && styles.inputBoxDark]}
              placeholder="Ask me anything....."
              placeholderTextColor={'#595963'}
              onFocus={() => setIsFocus(true)}
              onBlur={() => setIsFocus(false)}
              returnKeyType="send"
              value={value}
              onChangeText={(v) => setValue(v)}
              onSubmitEditing={() => {
                if (value.trim()) {
                  if (authData?.data?.data?.accessToken) {
                    axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
                  }
                  console.log(authData?.data);
                  navigation?.navigate('chats', { initialMessage: value });
                  setValue('');
                }
              }}
            />
            <View style={styles.inputButtonContainer}>
              <TouchableOpacity onPress={openGallery}>
                <Image
                  source={require('../../assets/icons/galary.png')}
                  style={styles.inputButtonIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              {isFocus && value?.length > 0 ? (
                <TouchableOpacity
                  onPress={() => {
                    if (value.trim()) {
                      if (authData?.data?.data?.accessToken) {
                        axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
                      }
                      navigation?.navigate('chats', { initialMessage: value });
                      setValue('');
                    }
                  }}
                >
                  <Image
                    source={require('../../assets/icons/send.png')}
                    style={[styles.inputButtonIcon, styles.inputButtonIconSend]}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity>
                  <Image
                    source={require('../../assets/icons/calculator.png')}
                    style={styles.inputButtonIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>

        </View>
      </View>

      <View style={[styles.bottomBarContainer, isDark && styles.bottomBarContainerDark]}>
        {DATA.map((elem, index) => (
          <TouchableOpacity
            key={index}
            style={{
              width: width / DATA.length,
              height: 80,
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
            }}
            onPress={() => handleNavigation(elem?.screen)}
          >
            <View style={{ width: 25, height: 25 }}>
              <Image
                source={elem?.img}
                style={{
                  width: '100%',
                  height: '100%',
                  resizeMode: 'contain',
                  transform: [{ scale: isSelected === index ? 1.2 : 1 }],
                }}
              />
            </View>
            <Text style={{ fontFamily: 'Lexend', fontSize: 12, color: '#595963' }}>{elem?.text}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </MainWrapper>
  );
};


const DATA = [
  {
    'img': require('../../assets/icons/library.png'),
    'text': 'Library',
    'screen': 'root',
  },
  {
    'img': require('../../assets/icons/tools.png'),
    'text': 'Tools',
    'screen': 'tools',
  },
  {
    'img': require('../../assets/icons/scan_icon_inactive.png'),
    'text': 'Scan & Solve',
    'screen': 'root',
  },
  {
    'img': require('../../assets/icons/tutor.png'),
    'text': 'Tutors',
    'screen': 'root',
  },
  {
    'img': require('../../assets/icons/profile.png'),
    'text': 'Profile',
    'screen': 'profile',
  },
];
const styles = StyleSheet.create({
  scrollViewContainer: {
    flexGrow: 1,
  },
  flexFullAndBetween: {
    flex: 1,
    justifyContent: 'space-between',
  },
  main: {
    justifyContent: 'flex-start',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  flexFullAndBetween: {
    flex: 1,
    justifyContent: 'space-between',
  },
  logOutButton: {
    borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, backgroundColor: '#FF7F23', paddingHorizontal: 12, justifyContent: 'center',
  },
  logOutButtonDark: {
    backgroundColor: '#2F2F3F',
  },
  logOutIcon: {
    transform: [{ rotate: '180deg' }],
  },
  langAndCoinContainer: {
    flexDirection: 'row', justifyContent: 'flex-end', gap: 16,
  },
  langButton: {
    borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 17.48, width: 45, justifyContent: 'center',
  },
  langText: {
    color: '#252538', fontFamily: 'Lexend', fontSize: 12,
  },
  langTextDark: {
    color: '#F2F2F2',
  },
  coinButton: {
    borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 17.48, width: 68, justifyContent: 'center',
  },
  container: {
    marginTop: 16,
  },
  welcomeText: {
    fontFamily: 'Lexend-Medium', fontSize: 15, color: '#292929', textAlign: 'center',
  },
  helpTextContainer: {
    marginTop: 6, maxWidth: '75%', margin: 'auto',
  },
  helpText: {
    fontFamily: 'Lexend-SemiBold', fontSize: 24, color: '#252538', textAlign: 'center',
  },
  scanMain: {
    justifyContent: 'center', alignItems: 'center', marginTop: 24,
  },
  scanContainer: {
    backgroundColor: '#FF7F23', height: 93, width: 93, borderRadius: '100%', justifyContent: 'center', alignItems: 'center',
  },
  scanImg: {
    height: 50, width: 50,
  },
  scanHereText: {
    fontFamily: 'Lexend-Medium', fontSize: 15, color: '#252538', textAlign: 'center', marginVertical: 16,
  },
  textWhite: {
    color: '#FFFFFF',
  },
  orText: {
    fontFamily: 'Montserrat-Regular', fontSize: 14, color: '#595963', textAlign: 'center', marginTop: 8, marginBottom: 16,
  },
  subjectContainer: {
    flexDirection: 'row', justifyContent: 'center', gap: 10, flexWrap: 'wrap',
    marginBottom: 16,
  },
  subjectChip: {
    shadowColor: '#000',
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 2,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingVertical: 8,
    paddingHorizontal: 17,
    borderRadius: 17.48,
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
  },
  subjectChipDark: {
    backgroundColor: 'rgba(245, 245, 245, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
  },
  subjectChipText: {
    fontFamily: 'Lexend-Light',
    fontSize: 14,
    color: 'rgba(41, 41, 41, 1)',
  },
  subjectChipTextDark: {
    color: '#F2F2F2',
  },
  inputMain: {
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  inputMainDark: {
    backgroundColor: '#2F2F3F',
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
  },
  mb24: {
    marginBottom: 24,
  },
  mb0: {
    marginBottom: 0,
  },
  inputBox: {
    paddingHorizontal: 16,
    width: '80%',
    height: 46,
    color: '#000',
  },
  inputBoxDark: {
    color: '#f2f2f2',
  },
  inputButtonContainer: {
    flexDirection: 'row',
    gap: 8,
    width: '20%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputButtonIcon: {
    width: 24, height: 22,
  },
  inputButtonIconSend: {
    tintColor: '#FF7F23',
  },
  bottomBarContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.29,
    shadowRadius: 4.65,
    elevation: 12,
    backgroundColor: 'white',
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center',
  },
  bottomBarContainerDark: {
    backgroundColor: '#2F2F3F',
  },
});
