import {useDispatch, useSelector} from 'react-redux';
import {MainWrapper} from '../../../components/mainWrapper/MainWrapper';
import {themeSelector} from '../../../redux/selector/theme/themeSelector';
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {BackButton} from '../../../components/button/BackButton';
import {getAccountSelector} from '../../../redux/selector/account/getAccountSelector';
import {getAccountActions} from '../../../redux/slice/account/getAccountSlice';
import {Modal, TouchableWithoutFeedback, ImageBackground} from 'react-native';
import {useCallback, useEffect, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {accountActions} from '../../../redux/slice/account/accountSlice';
import {responsiveStyleWrapper} from '../../../components/responsive/responsiveStyleWrapper';
import {accountSelector} from '../../../redux/selector/account/accountSelector';
import Toast from 'react-native-toast-message';
import {authActions} from '../../../redux/slice/auth/authSlice';
const {width} = Dimensions.get('window');
export const PersonalDetails = () => {
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const authData = useSelector(getAccountSelector);
  const [visible, setVisible] = useState(false);
  const dispatch = useDispatch();
  useFocusEffect(
    useCallback(() => {
      dispatch(getAccountActions.getDetails());
      dispatch(accountActions.reset());
    }, [dispatch]),
  );
  return (
    <MainWrapper isDark={isDark} style={styles?.main}>
      <View style={styles.headerContainer}>
        <View style={styles.headerTitleContainer}>
          <BackButton />
          <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>
            Personal Details
          </Text>
        </View>
        <TopRightMenu
          visible={visible}
          closeMenu={() => {
            setVisible(false);
          }}
          toggleMenu={() => {
            setVisible(!visible);
          }}>
          <TouchableOpacity
            onPress={() => {
              setVisible(!visible);
            }}
            style={[styles.dotIconWrapper]}>
            <Image
              style={styles?.dotIcon}
              source={
                isDark
                  ? require('../../../assets/icons/three_dots_dark.png')
                  : require('../../../assets/icons/three_dots.png')
              }
            />
          </TouchableOpacity>
        </TopRightMenu>
      </View>
      <ScrollView
        style={styles?.scrollView}
        contentContainerStyle={styles?.scrollViewContent}>
        <View style={styles?.formWrapper}>
          <View style={styles?.formContainer}>
            <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>
              Username
            </Text>
            <View
              style={[
                styles?.formInputContainer,
                isDark && styles?.formInputContainerDark,
              ]}>
              <TextInput
                style={[
                  styles?.formInputBox,
                  isDark && styles?.formInputBoxDark,
                ]}
                editable={false}
                value={authData?.data?.data?.name ?? 'N/A'}
              />
            </View>
          </View>
          <View style={styles?.formContainer}>
            <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>
              Email
            </Text>
            <View
              style={[
                styles?.formInputContainer,
                isDark && styles?.formInputContainerDark,
              ]}>
              <TextInput
                style={[
                  styles?.formInputBox,
                  isDark && styles?.formInputBoxDark,
                ]}
                editable={false}
                value={authData?.data?.data?.email ?? 'N/A'}
              />
            </View>
          </View>
          <View style={styles?.formContainer}>
            <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>
              Phone No.
            </Text>
            <View
              style={[
                styles?.formInputContainer,
                isDark && styles?.formInputContainerDark,
              ]}>
              <TouchableOpacity style={[styles?.formDropdownContainer]}>
                <Text
                  style={[
                    styles?.formDropdownText,
                    isDark && styles?.formInputBoxDark,
                  ]}>
                  {authData?.data?.data?.contactNumber?.split(' ')[0] ?? '+91'}
                </Text>
                <Image
                  style={[styles?.formDropdownImage]}
                  source={require('../../../assets/icons/chevron_down.png')}
                />
              </TouchableOpacity>
              <TextInput
                style={[
                  styles?.formDropdownInputBox,
                  isDark && styles?.formInputBoxDark,
                ]}
                editable={false}
                value={
                  authData?.data?.data?.contactNumber?.split(' ')[1]
                    ? authData?.data?.data?.contactNumber?.split(' ')[1]
                        ?.length > 0
                      ? authData?.data?.data?.contactNumber?.split(' ')[1]
                      : 'N/A'
                    : 'N/A'
                }
              />
            </View>
          </View>
          <View style={styles?.formContainer}>
            <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>
              State
            </Text>
            <View
              style={[
                styles?.formInputContainer,
                isDark && styles?.formInputContainerDark,
              ]}>
              <TextInput
                style={[
                  styles?.formInputBox,
                  isDark && styles?.formInputBoxDark,
                ]}
                editable={false}
                value={
                  authData?.data?.data?.state
                    ? authData?.data?.data?.state?.length > 0
                      ? authData?.data?.data?.state
                      : 'N/A'
                    : 'N/A'
                }
              />
            </View>
          </View>
          <View style={styles?.formContainer}>
            <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>
              Grade You Belong To
            </Text>
            <View
              style={[
                styles?.formInputContainer,
                isDark && styles?.formInputContainerDark,
              ]}>
              <TextInput
                style={[
                  styles?.formInputBox,
                  isDark && styles?.formInputBoxDark,
                ]}
                editable={false}
                value={
                  authData?.data?.data?.grade
                    ? authData?.data?.data?.grade?.length > 0
                      ? authData?.data?.data?.grade
                      : 'N/A'
                    : 'N/A'
                }
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </MainWrapper>
  );
};

const styles = responsiveStyleWrapper({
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
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Lexend-Medium',
    color: '#252538',
  },
  headerTitleDark: {
    color: '#FFFFFF',
  },
  dotIconWrapper: {
    height: 41,
    width: 41,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  dotIcon: {
    height: 5,
    width: 21,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingVertical: 16,
    paddingHorizontal: 22,
  },
  formWrapper: {
    flexDirection: 'column',
    gap: 10,
  },
  formContainer: {
    flexDirection: 'column',
    gap: 8,
  },
  formLabel: {
    fontFamily: 'Lexend-Medium',
    fontSize: 14,
    color: '#252538',
    lineHeight: 26,
  },
  formLabelDark: {
    color: '#FFFFFF',
  },
  formInputContainer: {
    borderWidth: 1,
    height: 56,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    borderRadius: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
  },
  formInputContainerDark: {
    backgroundColor: '#2F2F3F',
  },
  formInputBox: {
    width: width - 64,
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: '#595963',
  },
  formInputBoxDark: {
    color: '#F2F2F2',
  },
  formDropdownContainer: {
    width: 64,
    paddingHorizontal: 8,
    marginVertical: 6.5,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 127, 35, 0.25)',
  },
  formDropdownText: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: '#595963',
  },
  formDropdownImage: {
    marginRight: 12,
  },
  formDropdownInputBox: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: '#595963',
    width: width - 125,
    paddingLeft: 16,
  },
  formDropdownInputContainer: {
    borderWidth: 1,
    height: 56,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    borderRadius: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    padding: 6.5,
  },
});

const TopRightMenu = ({children, visible, toggleMenu, closeMenu}) => {
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const accountData = useSelector(accountSelector);
  const [isDeletedRequest, setIsDeletedRequest] = useState(false);
  useEffect(() => {
    setIsDeletedRequest(false);
  }, []);
  useEffect(() => {
    if (accountData?.data?.status && isDeletedRequest) {
      Toast.show({
        position: 'bottom',
        type: 'success',
        text1: accountData?.data?.message,
        visibilityTime: 2000,
        onHide: () => dispatch(authActions.reset()),
      });
    }
  }, [accountData, dispatch, isDeletedRequest]);

  return (
    <View style={stylesDropdown.wrapper}>
      {children}
      {visible && (
        <Modal transparent animationType="fade" visible={visible}>
          <TouchableWithoutFeedback onPress={closeMenu}>
            <View style={stylesDropdown.overlay}>
              <TouchableWithoutFeedback>
                <View style={stylesDropdown.menuWrapper}>
                  <ImageBackground
                    source={
                      isDark
                        ? require('../../../assets/icons/union_dark.png')
                        : require('../../../assets/icons/union.png')
                    }
                    style={stylesDropdown.dropdown}>
                    <TouchableOpacity
                      style={[stylesDropdown.menuItem]}
                      onPress={() => {
                        closeMenu();
                        navigation?.navigate('editProfile');
                      }}>
                      <Text
                        style={[
                          stylesDropdown.menuText,
                          isDark && stylesDropdown?.menuTextDark,
                        ]}>
                        Edit Profile
                      </Text>
                    </TouchableOpacity>
                    <View
                      style={[
                        stylesDropdown.divider,
                        isDark && stylesDropdown?.dividerDark,
                      ]}
                    />
                    <TouchableOpacity
                      style={stylesDropdown.menuItem}
                      onPress={() => {
                        Alert.alert(
                          'Delete',
                          'Do you want to delete your account?',
                          [
                            {
                              text: 'Cancel',
                              onPress: () => console.log('Cancel Pressed'),
                              style: 'cancel', // iOS specific style
                            },
                            {
                              text: 'Delete',
                              onPress: () => {
                                dispatch(accountActions.userDelete());
                                setIsDeletedRequest(true);
                              },
                            },
                          ],
                          {cancelable: false}, // Optional: prevents dismissing by tapping outside
                        );
                      }}>
                      <Text
                        style={[
                          stylesDropdown.menuText,
                          isDark && stylesDropdown?.menuTextDark,
                        ]}>
                        Delete Account
                      </Text>
                    </TouchableOpacity>
                  </ImageBackground>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </View>
  );
};

const stylesDropdown = responsiveStyleWrapper({
  wrapper: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 999,
  },
  iconButton: {
    padding: 8,
  },
  overlay: {
    flex: 1,
  },
  menuWrapper: {
    position: 'absolute',
    top: 48,
    right: 16,
  },
  dropdown: {
    width: 160,
    height: 90,
    justifyContent: 'center',
    paddingTop: 6,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  menuItem: {
    paddingHorizontal: 6,
    // backgroundColor:'blue',
  },
  menuText: {
    fontSize: 14,
    color: '#1C1D52',
    fontFamily: 'Arimo-Bold',
  },
  menuTextDark: {
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F2F2',
    marginVertical: 6,
  },
  dividerDark: {
    backgroundColor: 'rgba(165, 165, 165, 0.25)',
  },
});

export default TopRightMenu;
