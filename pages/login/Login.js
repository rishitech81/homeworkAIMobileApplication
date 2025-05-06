import { Fragment, useRef, useState } from 'react';
import { Animated, Image, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View } from 'react-native';
import { Animations } from '../../components/animations/Animations';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const loginSchema = yup.object().shape({
    email: yup.string().required('Please enter your email address').email('Please enter a valid email address'),
    password: yup.string().required('Please enter your password').min(6, 'Password must be at least 6 characters'),
});

const signupSchema = yup.object().shape({
    username: yup.string().required('Please enter your username').min(3, 'Username must be at least 3 characters'),
    email: yup.string().required('Please enter your email address').email('Please enter a valid email address'),
    password: yup.string().required('Please enter your password').min(6, 'Password must be at least 6 characters'),
});

const API = {
    login: 'http://3.110.50.120:5000/api/user/user-login',
    signup: 'http://3.110.50.120:5000/api/user/registration',
};

export const Login = ({ navigation }) => {
    const theme = useColorScheme();
    const isDark = theme === 'dark' ? true : false;
    const [sectionToggle, setSectionToggle] = useState(0);
    const [passwordToggle, setPasswordToggle] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(sectionToggle === 0 ? loginSchema : signupSchema),
        defaultValues: {
            username: '',
            email: '',
            password: '',
        },
    });

    const onBack = () => {
        navigation.goBack();
    };

    const moveAnimation = useRef(new Animated.Value(0)).current;

    const animate = (index) => {
        Animated.timing(moveAnimation, {
            toValue: index * 114,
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
          const response = await axios.post(API.login, obj);
          if (response.data?.status) {
            await AsyncStorage.setItem('refreshToken', response.data.data.refreshToken);
            Toast.show({
              position: 'bottom',
              type: 'success',
              text1: response.data?.message,
              onHide: () => {
                navigation.navigate('root');
              },
            });
          } else {
            Toast.show({
              position: 'bottom',
              type: 'error',
              text1: response.data?.message || 'Login failed',
            });
          }
        } catch (error) {
          Toast.show({
            position: 'bottom',
            type: 'error',
            text1: error.response?.data?.message || 'Network error occurred',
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
            setIsSubmitting(true);
            axios.post(API.signup, obj).then(r => r.data).then(res => {
                if (res && res?.status) {
                    Toast.show({
                        position: 'bottom',
                        type: 'success',
                        text1: res?.message,
                        onHide: () => {
                            navigation.navigate('otpVerification', { email: data.email });
                        },
                    });
                } else {
                    Toast.show({
                        position: 'bottom',
                        type: 'error',
                        text1: res?.message,
                    });
                }
                setIsSubmitting(false);
            });
        }
        catch (error) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: 'Network error occurred',
            });
            setIsSubmitting(false);
        }
        finally {

        }
    };

    return (
        <View style={[styles.main, isDark ? styles.mainDark : styles.mainLight]}>
            <View>
                <StatusBar backgroundColor={isDark ? '#181826' : '#fff'} />
                <View style={styles.backButtonWrapper}>
                    <TouchableOpacity onPress={onBack} style={[styles.backButton, isDark ? styles.backButtonDark : styles.backButtonLight]}>
                        {
                            isDark ?
                                <Image source={require('../../assets/icons/back_arrow_dark.png')} /> :
                                <Image source={require('../../assets/icons/back_arrow.png')} />
                        }
                    </TouchableOpacity>
                </View>
                <Text style={[styles.headerText, isDark ? styles.headerTextDark : styles.headerTextLight]}>Login or Sign up Today</Text>
                <View style={styles.paraTextWrapper}>
                    <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>Discover new opportunities and</Text>
                    <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>ways to help you in your studies</Text>
                </View>
                <View style={styles.toggleMain}>
                    <View style={[styles.toggleWrapper, isDark ? styles.toggleWrapperDark : styles.toggleWrapperLight]}>
                        <TouchableOpacity onPress={() => handleSectionToggle(0)} style={styles.toggleButton}>
                            {
                                sectionToggle === 0 ?
                                    <Text style={[styles.toggleButtonLoginActive, isDark ? styles.toggleButtonLoginActiveDark : styles.toggleButtonLoginActiveLight]}>Login</Text> :
                                    <Text style={[styles.toggleButtonLoginInactive, isDark ? styles.toggleButtonLoginInactiveDark : styles.toggleButtonLoginInactiveLight]}>Login</Text>
                            }
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleSectionToggle(1)} style={styles.toggleButton}>
                            {
                                sectionToggle === 1 ?
                                    <Text style={[styles.toggleButtonSignUpActive, isDark ? styles.toggleButtonSignUpActiveDark : styles.toggleButtonSignUpActiveLight]}>SignUp</Text> :
                                    <Text style={[styles.toggleButtonSignUpInactive, isDark ? styles.toggleButtonSignUpInactiveDark : styles.toggleButtonSignUpInactiveLight]}>SignUp</Text>
                            }
                        </TouchableOpacity>
                        <Animated.View style={[styles.toggleButtonAbsoluteView, { transform: [{ translateX: moveAnimation }] }]}>
                            <View style={[styles.toggleButtonAbsoluteBox, isDark ? styles.toggleButtonAbsoluteBoxDark : styles.toggleButtonAbsoluteBoxLight]} />
                        </Animated.View>
                    </View>
                </View>
                <View style={formStyles.form}>
                    <Animations.fade duration={500} key={sectionToggle} style={formStyles.formAnimation}>
                        {sectionToggle === 0 ?
                            <Fragment>
                                <Controller
                                    control={control}
                                    name="email"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View>
                                            <TextInput
                                                style={[
                                                    formStyles.input,
                                                    isDark ? formStyles.inputDark : formStyles.inputLight,
                                                    errors.email && formStyles.inputError,
                                                ]}
                                                placeholder="Enter your email"
                                                placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                                                textContentType="emailAddress"
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                            />
                                            {errors.email && (
                                                <Text style={formStyles.errorText}>{errors.email.message}</Text>
                                            )}
                                        </View>
                                    )}
                                />
                                <Controller
                                    control={control}
                                    name="password"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={formStyles.paswordBox}>
                                            <TextInput
                                                style={[
                                                    formStyles.input,
                                                    isDark ? formStyles.inputDark : formStyles.inputLight,
                                                    errors.password && formStyles.inputError,
                                                ]}
                                                placeholder="Enter your password"
                                                placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                                                secureTextEntry={!passwordToggle}
                                                textContentType="password"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                            />
                                            <View style={formStyles.passwordIconView}>
                                                <TouchableOpacity onPress={() => { setPasswordToggle(!passwordToggle); }}>
                                                    {
                                                        isDark ?
                                                            <Image source={require('../../assets/icons/fluent_eye.png')} /> :
                                                            <Image source={require('../../assets/icons/fluent_eye.png')} />
                                                    }
                                                </TouchableOpacity>
                                            </View>
                                            {errors.password && (
                                                <Text style={formStyles.errorText}>{errors.password.message}</Text>
                                            )}
                                        </View>
                                    )}
                                />
                            </Fragment> :
                            <Fragment>
                                <Controller
                                    control={control}
                                    name="username"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View>
                                            <TextInput
                                                style={[
                                                    formStyles.input,
                                                    isDark ? formStyles.inputDark : formStyles.inputLight,
                                                    errors.username && formStyles.inputError,
                                                ]}
                                                placeholder="Enter your username"
                                                placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                                                autoCapitalize="none"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                            />
                                            {errors.username && (
                                                <Text style={formStyles.errorText}>{errors.username.message}</Text>
                                            )}
                                        </View>
                                    )}
                                />
                                <Controller
                                    control={control}
                                    name="email"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View>
                                            <TextInput
                                                style={[
                                                    formStyles.input,
                                                    isDark ? formStyles.inputDark : formStyles.inputLight,
                                                    errors.email && formStyles.inputError,
                                                ]}
                                                placeholder="Enter email"
                                                placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                                                textContentType="emailAddress"
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                            />
                                            {errors.email && (
                                                <Text style={formStyles.errorText}>{errors.email.message}</Text>
                                            )}
                                        </View>
                                    )}
                                />
                                <Controller
                                    control={control}
                                    name="password"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <View style={formStyles.paswordBox}>
                                            <TextInput
                                                style={[
                                                    formStyles.input,
                                                    isDark ? formStyles.inputDark : formStyles.inputLight,
                                                    errors.password && formStyles.inputError,
                                                ]}
                                                placeholder="Enter your password"
                                                placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                                                secureTextEntry={!passwordToggle}
                                                textContentType="password"
                                                value={value}
                                                onBlur={onBlur}
                                                onChangeText={onChange}
                                            />
                                            <View style={formStyles.passwordIconView}>
                                                <TouchableOpacity onPress={() => { setPasswordToggle(!passwordToggle); }}>
                                                    {
                                                        isDark ?
                                                            <Image source={require('../../assets/icons/fluent_eye.png')} /> :
                                                            <Image source={require('../../assets/icons/fluent_eye.png')} />
                                                    }
                                                </TouchableOpacity>
                                            </View>
                                            {errors.password && (
                                                <Text style={formStyles.errorText}>{errors.password.message}</Text>
                                            )}
                                        </View>
                                    )}
                                />
                            </Fragment>}
                    </Animations.fade>
                    {sectionToggle === 0 ?
                        <TouchableOpacity>
                            <Text style={[formStyles.forgotPassword, isDark ? formStyles.forgotPasswordDark : formStyles.forgotPasswordLight]}>Forgot password?</Text>
                        </TouchableOpacity> : null}
                    <View style={formStyles.submitWrap}>
                        <TouchableOpacity
                            onPress={handleSubmit(onSubmit)}
                            style={[
                                formStyles.submitButton,
                                isDark ? formStyles.submitButtonDark : formStyles.submitButtonLight,
                                isSubmitting && formStyles.submitButtonDisabled,
                            ]}
                            disabled={isSubmitting}
                        >
                            <Text style={formStyles.submitButtonText}>
                                {isSubmitting ? 'Processing...' : sectionToggle === 0 ? 'Login' : 'Sign up'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={[formStyles.socialAuthText, isDark ? formStyles.socialAuthTextDark : formStyles.socialAuthTextLight]}>Or continue with</Text>
                    <View style={formStyles.socialAuthButtonWrap}>
                        <TouchableOpacity
                            style={[formStyles.socialAuthButton]}>
                            <Image source={require('../../assets/logo/google.png')} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={formStyles.socialAuthButton}>
                            <Image source={require('../../assets/logo/apple.png')} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            {sectionToggle === 1 ?
                <Text style={[formStyles.termAndCondText, isDark ? formStyles.termAndCondTextDark : formStyles.termAndCondTextLight]}>By signing up you agree to <Text style={formStyles.termAndCond400}>AI Homework</Text> Assistant <Text style={formStyles.termAndCondCapitalizeAndUnderline}>terms & conditions</Text> and Our <Text style={formStyles.termAndCondCapitalizeAndUnderline}>Privacy Policy</Text></Text>
                : null}
        </View>
    );
};

export const formStyles = StyleSheet.create({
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
        fontFamily: 'Montserrat',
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
        fontFamily: 'Montserrat',
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 17.66,
    },
    forgotPasswordLight: {
        color: '#595963',
    },
    forgotPasswordDark: {
        color: '#F2F2F2',
    },
    submitWrap: {
        marginVertical: 24,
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
        fontFamily: 'Lexend-Light',
        fontSize: 13,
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
        fontFamily: 'Lexend',
        fontWeight: '300',
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
});
const styles = StyleSheet.create({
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
        fontFamily: 'Montserrat',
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
        width: 120,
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
        fontFamily: 'Montserrat',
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
        fontFamily: 'Montserrat',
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
        width: 120,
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
