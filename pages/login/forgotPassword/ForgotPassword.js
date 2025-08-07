import { Fragment, useEffect, useState } from 'react';
import { Image, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { Animations } from '../../../components/animations/Animations';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { formStyles } from '../Login';
import Toast from 'react-native-toast-message';
import { Button } from '../../../components/button/Button';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from '../../../redux/selector/authSelector';
import { authActions } from '../../../redux/slice/auth/authSlice';
import { CustomInput } from '../../../components/input/Input';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../../components/responsive/responsiveStyleWrapper';

const forgotPasswordSchema = yup.object().shape({
    email: yup.string().required('Please enter your email address').email('Please enter a valid email address'),
});

export const ForgotPassword = ({ navigation }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();
    const authData = useSelector(authSelector);
    const {
        control,
        handleSubmit,
        formState: { errors },
        getValues,
    } = useForm({
        resolver: yupResolver(forgotPasswordSchema),
        defaultValues: {
            email: '',
        },
    });

    const onBack = () => {
        navigation.goBack();
    };
    const onSubmit = (data) => {
        onForgotPassword(data);
    };
    const onForgotPassword = async (data) => {
        let obj = {
            email: data?.email,
        };
        try {
            dispatch(authActions?.forgot_password(obj));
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

    useEffect(() => {
        if (authData && authData?.data?.isForgetPassword && authData?.data?.message) {
            if (authData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: authData.data?.message,
                    visibilityTime: 2000,
                    onHide: () => {
                        navigation.navigate('otpVerification', { email: getValues('email'), redirect: 'newPassword', redirectState: { email: getValues('email') } });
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


    }, [authData, dispatch, getValues, navigation]);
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
                <Text style={[styles.headerText, isDark ? styles.headerTextDark : styles.headerTextLight]}>Forgot password?</Text>
                <View style={styles.paraTextWrapper}>
                    <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>Enter your email above to get password reset code</Text>
                </View>
                <View style={formStyles.form}>
                    <Animations.fade duration={500} style={formStyles.formAnimation}>
                        <Fragment>
                            <Controller
                                control={control}
                                name="email"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <CustomInput
                                        placeholder="Enter email"
                                        value={value}
                                        onBlur={onBlur}
                                        onChangeText={onChange}
                                        error={errors?.email ? errors?.email?.message : ''}
                                    />
                                )}
                            />
                        </Fragment>
                    </Animations.fade>
                    <View style={[formStyles.submitWrap]}>
                        <Button
                            title={authData?.isFetching ? 'Processing...' : 'Recover'}
                            onPress={handleSubmit(onSubmit)}
                            loading={authData?.isFetching}
                            disabled={authData?.isFetching}
                            variant="primary"
                            darkMode={isDark}
                        />
                    </View>
                </View>
            </View>
        </MainWrapper>
    );
};
const styles = responsiveStyleWrapper({
    submitWrap:{
        marginTop:64,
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
        maxWidth: '70%',
        margin: 'auto',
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
