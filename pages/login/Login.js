import { useEffect, useRef, useState } from 'react';
import { Animated, Image, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { Animations } from '../../components/animations/Animations';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SocialAuthButtons } from '../../components/socialAuth/SocialAuthButtons';
import { Button } from '../../components/button/Button';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { useDispatch, useSelector } from 'react-redux';
import { authActions } from '../../redux/slice/auth/authSlice';
import { authSelector } from '../../redux/selector/authSelector';
import { usernameActions } from '../../redux/slice/auth/usernameSlice';
import { usernameSelector } from '../../redux/selector/auth/username/usernameSelector';
import { Config } from '../../config/Config';
import { CustomInput } from '../../components/input/Input';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { useResponsive } from '../../components/responsive/useResponsive';

const loginSchema = yup.object().shape({
    email: yup.string()
        .required('Please enter your email address')
        .email('Please enter a valid email address')
        .max(254, 'Email cannot exceed 254 characters')
        .matches(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
            'Please enter a valid email address'
        ),

    password: yup.string()
        .required('Please enter your password')
        .min(6, 'Password must be at least 6 characters')
        .max(20, 'Password cannot exceed 20 characters')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
        .matches(/[0-9]/, 'Password must contain at least one number')
        .matches(/[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]+/, 'Password must contain at least one special character'),
});

const signupSchema = yup.object().shape({
    username: yup.string()
        .required('Please enter your username')
        .min(3, 'Username must be at least 3 characters')
        .max(20, 'Username cannot exceed 20 characters')
        .matches(/^(?!.*\.\.)[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores.')
        .matches(/^[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores.'),

    email: yup.string()
        .required('Please enter your email address')
        .email('Please enter a valid email address')
        .max(254, 'Email cannot exceed 254 characters')
        .matches(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
            'Please enter a valid email address'
        ),

    password: yup.string()
        .required('Please enter your password')
        .min(6, 'Password must be at least 6 characters')
        .max(20, 'Password cannot exceed 20 characters')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
        .matches(/[0-9]/, 'Password must contain at least one number')
        .matches(/[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]+/, 'Password must contain at least one special character'),
});

export const Login = ({ navigation }) => {
    const [sectionToggle, setSectionToggle] = useState(0);
    const [, setIsSubmitting] = useState(false);
    const authData = useSelector(authSelector);
    const usernameData = useSelector(usernameSelector);
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [isUsernameAvailable, setIsUsernameAvailable] = useState();
    const dispatch = useDispatch();
    const responsive = useResponsive();
    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        getValues,
        watch,
        trigger,
    } = useForm({
        resolver: yupResolver(sectionToggle === 0 ? loginSchema : signupSchema),
        defaultValues: {
            username: '',
            email: '',
            password: '',
        },
        reValidateMode: 'onChange',
    });

    const onBack = () => {
        navigation.goBack();
    };

    const moveAnimation = useRef(new Animated.Value(0)).current;

    const animate = (index) => {
        Animated.timing(moveAnimation, {
            toValue: index * 120,
            duration: 500,
            useNativeDriver: true,
        }).start();
    };

    const handleSectionToggle = (index) => {
        setSectionToggle(index);
        animate(index);
        reset();
    };

    const onSubmit = async (data) => {
        try {
            if (sectionToggle === 0) {
                onLogin(data);
            }
            else {
                onSignUp(data);
            }
        } catch (error) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: 'Network error occurred',
                visibilityTime: 2000,
            });
        } finally {
        }
    };
    const onLogin = async (data) => {
        let obj = {
            email: data?.email,
            password: data?.password,
        };
        try {
            setIsSubmitting(true);
            dispatch(authActions.login(obj));
        } catch (error) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: error.response?.data?.message || 'Network error occurred',
                visibilityTime: 2000,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const onSignUp = async (data) => {
        let obj = {
            userName: data?.username,
            email: data?.email,
            password: data?.password,
        };
        try {
            dispatch(authActions.signup(obj));

        }
        catch (error) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: 'Network error occurred',
                visibilityTime: 2000,
            });
            setIsSubmitting(false);
        }
        finally {

        }
    };

    async function onGoogleSignIn() {
        try {
            GoogleSignin.configure({
                webClientId: Config.GOOGLE_WEB_CLIENT_ID,
            });
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const result = await GoogleSignin.signIn();
            const { accessToken } = await GoogleSignin.getTokens();
            if (result && result?.data?.user && accessToken) {
                let obj = {
                    'provider': 'google',
                    'userName': result?.data?.user?.name,
                    'email': result?.data?.user?.email,
                    'token': result?.data?.idToken,
                };
                try {
                    setIsSubmitting(true);
                    dispatch(authActions?.login(obj));
                } catch (error) {
                    Toast.show({
                        position: 'bottom',
                        type: 'error',
                        text1: error?.message,
                        visibilityTime: 2000,
                    });
                    dispatch(authActions?.reset());
                } finally {
                    setIsSubmitting(false);
                }
            }
        }
        catch (error) {
            if (error.code === statusCodes.SIGN_IN_CANCELLED) {
                Toast.show({
                    type: 'error',
                    text1: 'sign in cancelled',
                });
            } else if (error.code === statusCodes.IN_PROGRESS) {
                Toast.show({
                    type: 'error',
                    text1: 'sign in in progress',
                });
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                Toast.show({
                    type: 'error',
                    text1: 'sign in play services not available',
                });
            } else if (error?.message === 'Network Error') {
                Toast.show({
                    type: 'error',
                    text1: 'sign in network error',
                });
            }
        } finally {
        }
    }
    useEffect(() => { dispatch(authActions?.reset()); }, [dispatch]);
    useEffect(() => {
        const fetchLoginAPI = async () => {
            console.log(authData?.data);
            if (authData && authData?.data && authData?.data?.isLogin && authData?.data?.message) {
                if (authData?.data?.status) {
                    if (authData?.data?.message === 'OTP not verified, OTP send successfully.') {
                        Toast.show({
                            position: 'bottom',
                            type: 'error',
                            text1: authData?.data?.message,
                            visibilityTime: 2000,
                            onHide: () => {
                                navigation.navigate('otpVerification', { email: getValues('email') });
                                dispatch(authActions?.reset());
                            },
                        });
                    } else {
                        try {
                            await saveRefreshToken(authData?.data?.data?.refreshToken);
                            console.log('refresh token added...');
                        } catch (err) {
                            console.log(err?.message);
                        }
                    }
                    // Toast.show({
                    //     position: 'bottom',
                    //     type: 'success',
                    //     text1: authData?.data?.message,
                    //     visibilityTime: 1000,
                    // });
                }
                else {
                    AsyncStorage.removeItem('refreshToken');
                    Toast.show({
                        position: 'bottom',
                        type: 'error',
                        text1: authData?.data?.message,
                        visibilityTime: 2000,
                        onHide: () => {
                            GoogleSignin.signOut().then(() => {
                                dispatch(authActions?.reset());
                            });
                        },
                    });

                }
                //dispatch(authActions?.reset());
            }
            else if (authData && authData?.data?.isSignUp && authData?.data?.message) {
                if (authData?.data?.status) {
                    navigation.navigate('otpVerification', { email: getValues('email') });
                    dispatch(authActions?.reset());
                }
                else {
                    Toast.show({
                        position: 'bottom',
                        type: 'error',
                        text1: authData?.data?.message,
                        visibilityTime: 2000,
                    });
                }
                dispatch(authActions?.reset());

            }
        };
        fetchLoginAPI();

    }, [authData, dispatch, getValues, navigation]);
    const saveRefreshToken = async (token) => {
        try {
            await AsyncStorage.setItem('refreshToken', token);
            const savedToken = await AsyncStorage.getItem('refreshToken');
            console.log('Token saved and verified:', savedToken);
        } catch (err) {
            ////console.error('Error saving token:', err);
        }
    };
    const watchUsername = watch('username');
    useEffect(() => {
        const validateAndCheck = async () => {
            const isValid = await trigger('username');
            if (isValid && watchUsername.length > 0) {
                let obj = { 'userName': watchUsername };
                console.log(obj);
                dispatch(usernameActions.verify(obj));
            } else {
                setIsUsernameAvailable(null);
            }
        };
        let timeout = setTimeout(() => {
            validateAndCheck();
        }, 500);
        return () => clearTimeout(timeout);
    }, [dispatch, trigger, watchUsername]);
    useEffect(() => {
        if (usernameData?.data?.status === false) {
            setIsUsernameAvailable(true);
        } else if (usernameData?.data?.status === true) {
            setIsUsernameAvailable(false);
        } else {
            setIsUsernameAvailable();
        }
    }, [usernameData]);

    return (
        <MainWrapper isDark={isDark}>
            <ScrollView
                contentContainerStyle={styles?.scrollViewContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles?.scrollViewMainContainer}>
                    <StatusBar backgroundColor={isDark ? '#181826' : '#fff'} />

                    {/* Back Button */}
                    <View style={styles.backButtonWrapper}>
                        <TouchableOpacity
                            onPress={onBack}
                            style={[styles.backButton, isDark ? styles.backButtonDark : styles.backButtonLight]}
                        >
                            <Image
                                source={
                                    isDark
                                        ? require('../../assets/icons/back_arrow_dark.png')
                                        : require('../../assets/icons/back_arrow.png')
                                }
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Header */}
                    <Text style={[styles.headerText, isDark ? styles.headerTextDark : styles.headerTextLight]}>
                        Login or Sign up Today
                    </Text>

                    {/* Paragraph */}
                    <View style={styles.paraTextWrapper}>
                        <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>
                            Discover new opportunities and
                        </Text>
                        <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>
                            ways to help you in your studies
                        </Text>
                    </View>

                    {/* Toggle Buttons */}
                    <View style={styles.toggleMain}>
                        <View style={[styles.toggleWrapper, isDark ? styles.toggleWrapperDark : styles.toggleWrapperLight]}>
                            <TouchableOpacity onPress={() => handleSectionToggle(0)} style={[styles.toggleButton, { width: 120 }]}>
                                <Text
                                    style={
                                        sectionToggle === 0
                                            ? [styles.toggleButtonLoginActive, isDark ? styles.toggleButtonLoginActiveDark : styles.toggleButtonLoginActiveLight]
                                            : [styles.toggleButtonLoginInactive, isDark ? styles.toggleButtonLoginInactiveDark : styles.toggleButtonLoginInactiveLight]
                                    }
                                >
                                    Login
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleSectionToggle(1)} style={[styles.toggleButton, { width: 120 }]}>
                                <Text
                                    style={
                                        sectionToggle === 1
                                            ? [styles.toggleButtonSignUpActive, isDark ? styles.toggleButtonSignUpActiveDark : styles.toggleButtonSignUpActiveLight]
                                            : [styles.toggleButtonSignUpInactive, isDark ? styles.toggleButtonSignUpInactiveDark : styles.toggleButtonSignUpInactiveLight]
                                    }
                                >
                                    Sign up
                                </Text>
                            </TouchableOpacity>

                            {/* Toggle Animation */}
                            <Animated.View
                                style={[styles.toggleButtonAbsoluteView, { transform: [{ translateX: moveAnimation }] }]}
                            >
                                <View
                                    style={[
                                        styles.toggleButtonAbsoluteBox,
                                        isDark ? styles.toggleButtonAbsoluteBoxDark : styles.toggleButtonAbsoluteBoxLight,
                                    ,{width:114}]}
                                />
                            </Animated.View>
                        </View>
                    </View>

                    {/* Form Fields */}
                    <View style={formStyles.form}>
                        <Animations.fade duration={500} key={sectionToggle} style={formStyles.formAnimation}>
                            {sectionToggle === 0 ? (
                                // Login Form
                                <>
                                    <Controller
                                        control={control}
                                        name="email"
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <CustomInput
                                                placeholder="Enter email"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                                error={errors?.email?.message || ''}
                                            />
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name="password"
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <CustomInput
                                                placeholder="Enter your password"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                                secureTextEntry
                                                error={errors?.password?.message || ''}
                                            // showPasswordStrength
                                            />
                                        )}
                                    />
                                </>
                            ) : (
                                // Signup Form
                                <>
                                    <Controller
                                        control={control}
                                        name="username"
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <CustomInput
                                                placeholder="Username"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                                success={
                                                    isUsernameAvailable === true ? 'Username is available' : ''
                                                }
                                                error={
                                                    errors?.username?.message ||
                                                    (isUsernameAvailable === false ? 'Username is already taken' : '')
                                                }
                                            />
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name="email"
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <CustomInput
                                                placeholder="Enter your email"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                                error={errors?.email?.message || ''}
                                            />
                                        )}
                                    />
                                    <Controller
                                        control={control}
                                        name="password"
                                        render={({ field: { onChange, onBlur, value } }) => (
                                            <CustomInput
                                                placeholder="Password"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                                secureTextEntry
                                                error={errors?.password?.message || ''}
                                                showPasswordStrength
                                            />
                                        )}
                                    />
                                </>
                            )}
                        </Animations.fade>

                        {sectionToggle === 0 && (
                            <TouchableOpacity onPress={() => navigation.navigate('forgotPassword')}>
                                <Text style={[formStyles.forgotPassword, isDark ? formStyles.forgotPasswordDark : formStyles.forgotPasswordLight]}>
                                    Forgot password?
                                </Text>
                            </TouchableOpacity>
                        )}

                        <View style={formStyles.submitWrap}>
                            <Button
                                title={authData?.isFetching ? 'Processing...' : sectionToggle === 0 ? 'Login' : 'Sign Up'}
                                onPress={handleSubmit(onSubmit)}
                                loading={authData?.isFetching}
                                disabled={authData?.isFetching}
                                variant="primary"
                                darkMode={isDark}
                            />
                        </View>

                        <Text style={[formStyles.socialAuthText, isDark ? formStyles.socialAuthTextDark : formStyles.socialAuthTextLight]}>
                            Or continue with
                        </Text>
                        <SocialAuthButtons onGoogleSignIn={onGoogleSignIn} />
                    </View>

                    {/* Terms & Conditions (Only Signup) */}
                    {sectionToggle === 1 && (
                        <Text
                            style={[
                                formStyles.termAndCondText,
                                isDark ? formStyles.termAndCondTextDark : formStyles.termAndCondTextLight,
                            ]}
                        >
                            By signing up you agree to{' '}
                            <Text style={formStyles.termAndCond400}>AI Homework</Text> Assistant{' '}
                            <Text onPress={() => navigation.navigate('termsAndCondition')} style={formStyles.termAndCondCapitalizeAndUnderline}>terms & conditions</Text> and Our{' '}
                            <Text onPress={() => navigation.navigate('privacyPolicy')} style={formStyles.termAndCondCapitalizeAndUnderline}>Privacy Policy</Text>
                        </Text>
                    )}
                </View>
            </ScrollView>
        </MainWrapper>
    );
};

export const formStyles = responsiveStyleWrapper({
    form: {
        marginVertical: 24,
        gap: 16,
    },
    formAnimation: {
        gap: 16,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        height: 56,
        paddingHorizontal: 16,
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        lineHeight: 17.66,
    },
    inputLight: {
        backgroundColor: '#fff',
        borderColor: 'rgba(165, 165, 165, 0.25)',
        color: 'rgba(47, 47, 63, 1)',
    },
    inputDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
        borderColor: 'rgba(165, 165, 165, 0.25)',
        color: '#fff',
    },
    paswordBox: {
        position: 'relative',
    },
    passwordIconView: {
        position: 'absolute',
        right: 12,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    forgotPassword: {
        textAlign: 'right',
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 17.66,
    },
    forgotPasswordLight: {
        color: '#595963',
    },
    forgotPasswordDark: {
        color: '#85858b',
    },
    submitWrap: {
        marginVertical: 24,
        marginBottom: 36,
    },
    submitButton: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 28,
    },
    submitButtonDark: {
        backgroundColor: '#FF9446',
    },
    submitButtonLight: {
        backgroundColor: '#FF7F23',
    },
    submitButtonText: {
        color: '#fff',
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        lineHeight: 29.43,
    },
    socialAuthText: {
        textAlign: 'center',
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        verticalAlign: 'bottom',
    },
    socialAuthTextLight: {
        color: '#595963',
    },
    socialAuthTextDark: {
        color: '#F2F2F2',
    },
    socialAuthButtonWrap: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
    },
    socialAuthButton: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,

        elevation: 3,
        backgroundColor: 'white',
        height: 52,
        width: 52,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 120,
        borderWidth: 1,
        borderColor: '#f2f2f2',
    },
    termAndCondText: {
        textAlign: 'center',
        lineHeight: 18,
        fontFamily: 'Lexend-Light',
        fontSize: 12,
    },
    termAndCondTextLight: {
        color: '#595963',
    },
    termAndCondTextDark: {
        color: '#F2F2F2',
    },
    termAndCond400: {
        fontFamily: 'Lexend-Regular',
    },
    termAndCondCapitalizeAndUnderline: {
        textTransform: 'capitalize',
        textDecorationLine: 'underline',
    },
    inputError: {
        borderColor: 'rgba(165, 165, 165, 0.25)',
    },
    errorText: {
        color: 'rgba(255, 65, 65, 1)',
        fontSize: 12,
        marginTop: 4,
        fontFamily: 'Lexend-Light',
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
});
const styles = responsiveStyleWrapper({
    scrollViewContainer: {
        paddingBottom: 40,
        flexGrow: 1,
    },
    scrollViewMainContainer: {
        flex: 1,
    },
    main: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        flex: 1,
        justifyContent: 'space-between',
    },
    mainDark: {
        backgroundColor: '#181826',
    },
    mainLight: {
        backgroundColor: '#fff',
    },
    backButtonWrapper: {
        display: 'flex',
        marginBottom: 24,
    },
    backButton: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 12,
        width: 41,
        height: 41,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButtonLight: {
        backgroundColor: '#fff',
    },
    backButtonDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
    },
    headerText: {
        fontSize: 24,
        textAlign: 'center',
        fontFamily: 'Lexend-Bold',
        fontWeight: '600',
        lineHeight: 29.43,
    },
    headerTextLight: {
        color: 'rgba(37, 37, 56, 1)',
    },
    headerTextDark: {
        color: '#fff',
    },
    paraTextWrapper: {
        paddingTop: 8,
        paddingBottom: 16,
    },
    paraText: {
        fontSize: 14,
        textAlign: 'center',
        fontFamily: 'Montserrat-Regular',
    },
    paraTextLight: {
        color: 'rgba(89, 89, 99, 1)',
    },
    paraTextDark: {
        color: 'rgba(242, 242, 242, 1)',
    },
    toggleMain: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 12,
    },
    toggleWrapper: {
        height: 46,
        borderRadius: 21,
        display: 'flex',
        flexDirection: 'row',
        position: 'relative',
    },
    toggleWrapperLight: {
        backgroundColor: 'rgba(245, 245, 245, 1)',
    },
    toggleWrapperDark: {
        backgroundColor: '#2F2F3F',
    },
    toggleButton: {
        // width: 120,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    toggleButtonLoginActive: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        lineHeight: 17.66,
    },
    toggleButtonLoginInactive: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        lineHeight: 17.66,
    },
    toggleButtonLoginActiveLight: {
        color: '#FF7F23',
    },
    toggleButtonLoginInactiveLight: {
        color: '#252538',
    },
    toggleButtonLoginActiveDark: {
        color: '#FF9446',
    },
    toggleButtonLoginInactiveDark: {
        color: '#F2F2F2',
    },
    toggleButtonSignUpActive: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        lineHeight: 17.66,
    },
    toggleButtonSignUpInactive: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        lineHeight: 17.66,
    },
    toggleButtonSignUpActiveLight: {
        color: '#FF7F23',
    },
    toggleButtonSignUpInactiveLight: {
        color: '#252538',
    },
    toggleButtonSignUpActiveDark: {
        color: '#FF9446',
    },
    toggleButtonSignUpInactiveDark: {
        color: '#F2F2F2',
    },
    toggleButtonAbsoluteView: {
        position: 'absolute',
        top: 3,
        left: 3,
    },
    toggleButtonAbsoluteBox: {
        // width: 120,
        height: 40,
        zIndex: 3,
        borderRadius: 21,
    },
    toggleButtonAbsoluteBoxDark: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    toggleButtonAbsoluteBoxLight: {
        backgroundColor: '#fff',
    },
});
