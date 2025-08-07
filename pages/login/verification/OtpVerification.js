import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Keyboard,
    StatusBar,
    Image,
} from 'react-native';
import { formStyles } from '../Login';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from '../../../redux/selector/authSelector';
import { authActions } from '../../../redux/slice/auth/authSlice';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../../components/responsive/responsiveStyleWrapper';


const OtpVerification = ({ navigation, route }) => {
    const { email, redirect, redirectState } = route.params || {};
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [otp, setOtp] = useState(['', '', '', '']);
    const inputRefs = useRef([]);
    const [timeLeft, setTimeLeft] = useState(120);
    const [isResend, setIsResend] = useState(false);
    const dispatch = useDispatch();
    const authData = useSelector(authSelector);
    const [loadingType, setLoadingType] = useState();
    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
            setIsResend(false);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0) {
            setIsResend(true);
        }
    }, [timeLeft]);

    const formattedTime = `${Math.floor(timeLeft / 60).toString().padStart(2, '0')}:${(timeLeft % 60).toString().padStart(2, '0')}`;

    const handleOtpChange = (text, index) => {
        const numericText = text.replace(/[^0-9]/g, '');
        const newOtp = [...otp];
        newOtp[index] = numericText;
        setOtp(newOtp);
        if (numericText && index < 3) {
            inputRefs.current[index + 1].focus();
        }
        if (index === 3 && numericText) {
            handleSubmit();
        }
    };
    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
            const newOtp = [...otp];
            newOtp[index - 1] = '';
            setOtp(newOtp);
        }
    };
    const handleSubmit = () => {
        Keyboard.dismiss();
        const enteredOtp = otp.join('');
        if (enteredOtp.length === 4) {
            onVerify({ email: email, otp: enteredOtp });
        } else {
        }
    };
    const onVerify = async (data) => {
        setLoadingType('verify');
        let obj = {
            email: data?.email,
            otp: data?.otp,
        };
        try {
            dispatch(authActions?.verify_otp(obj));
        }
        catch (error) {
            setLoadingType();
            Toast.show({
                position: 'bottom',
                type: 'error',
                visibilityTime: 2000,
                text1: 'Network error occurred',
            });
        }
        finally {

        }
    };
    const onResend = async () => {
        setLoadingType('resend');
        let obj = {
            email: email,
        };
        try {
            dispatch(authActions?.resend_login_otp(obj));
        }
        catch (error) {
            setLoadingType();
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: 'Network error occurred',
                visibilityTime: 2000,
            });
        }
    };
    const onBack = () => {
        navigation.goBack();
    };
    useEffect(() => {
        if (authData && authData?.data?.isMatchLoginOtp && authData?.data?.message) {
            if (authData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: authData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => {
                        navigation.navigate(redirect ? redirect : 'otpVerified', redirectState ? redirectState : {});
                        dispatch(authActions?.reset());
                    },
                });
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
        else if (authData && authData?.data?.isResendLoginOtp && authData?.data?.message) {
            if (authData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: authData?.data?.message,
                    visibilityTime: 2000,
                });

            }
            else {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: authData?.data?.message,
                    visibilityTime: 2000,
                });

            }
            setIsResend(false);
            setTimeLeft(120);
            dispatch(authActions?.reset());

        }

    }, [authData, dispatch, navigation, redirect, redirectState]);

    return (
        <MainWrapper isDark={isDark}>
            <View>
                <StatusBar backgroundColor={isDark ? '#181826' : '#fff'} />
                <View style={styles.backButtonWrapper}>
                    <TouchableOpacity onPress={onBack} style={[styles.backButton, isDark ? styles.backButtonDark : styles.backButtonLight]}>
                        {
                            isDark ?
                                <Image source={require('../../../assets/icons/back_arrow_dark.png')} /> :
                                <Image source={require('../../../assets/icons/back_arrow.png')} />
                        }
                    </TouchableOpacity>
                </View>
                <Text style={[styles.headerText, isDark ? styles.headerTextDark : styles.headerTextLight]}>Verify OTP</Text>
                <View style={styles.paraTextWrapper}>
                    <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>Enter the verification code we just sent to your registered email address</Text>
                </View>
                <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            style={[formStyles.input, styles.otpInput, isDark ? formStyles.inputDark : formStyles.inputLight]}
                            keyboardType="numeric"
                            maxLength={1}
                            value={digit}
                            onChangeText={(text) => handleOtpChange(text, index)}
                            onKeyPress={(e) => handleKeyPress(e, index)}
                            ref={(ref) => (inputRefs.current[index] = ref)}
                            onFocus={() => {
                                inputRefs.current[index]?.setNativeProps({
                                    selection: { start: 0, end: 1 },
                                });
                            }}
                            onSubmitEditing={() => {
                                if (index < 3 && otp[index]) {
                                    inputRefs.current[index + 1].focus();
                                }
                            }}
                            contextMenuHidden={true}
                            caretHidden={true}
                            importantForAutofill="no"
                            autoComplete="off"
                            autoFocus={index === 0}
                        />
                    ))}
                </View>
                <View style={styles.otpTimeoutWrap}>
                    <View style={styles.otpTimeoutTextWrap}>
                        <Text style={[styles.otpTimeoutText, isDark ? styles.otpTimeoutTextDark : styles.otpTimeoutTextLight]}>Your OTP will expire in</Text>
                        <Image source={require('../../../assets/icons/clock.png')} />
                        <Text style={styles.otpTimeoutTextColored}>{formattedTime}</Text>
                    </View>
                    {isResend ? <TouchableOpacity onPress={onResend} style={styles.resendOtpWrap}>
                        <Text style={styles.resendOtpText}>{authData?.isFetching && loadingType === 'resend' ? 'Resending...' : 'Resend OTP'}</Text>
                    </TouchableOpacity> : null}
                </View>
            </View>
            <View style={[formStyles.submitWrap]}>
                <TouchableOpacity onPress={handleSubmit} style={[formStyles.submitButton, isDark ? formStyles.submitButtonDark : formStyles.submitButtonLight]}>
                    <Text style={formStyles.submitButtonText}>{authData?.isFetching && loadingType === 'verify' ? 'Verifying...' : 'Verify'}</Text>
                </TouchableOpacity>
            </View>
        </MainWrapper>
    );
};

const styles = responsiveStyleWrapper({
    submitWrap: {
        marginBottom: 150,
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
    container: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
        color: '#333',
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 30,
        textAlign: 'center',
        color: '#666',
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 24,
    },
    otpInput: {
        width: '20%',
        height: 60,
        textAlign: 'center',
        fontFamily: 'Lexend-Light',
        fontSize: 24,
    },
    otpTimeoutWrap: {
        gap: 16,
    },
    otpTimeoutTextWrap: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 6,
        alignItems: 'center',
    },
    otpTimeoutText: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
    },
    otpTimeoutTextLight: {
        color: '#595963',
    },
    otpTimeoutTextDark: {
        color: '#F2F2F2',
    },
    otpTimeoutTextColored: {
        color: '#FF7F23',
    },
    resendOtpWrap: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    resendOtpText: {
        color: '#FF7F23',
        fontFamily: 'Lexend-Medium',
    },
});

export default OtpVerification;
