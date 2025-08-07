import { Fragment, useEffect, useMemo } from 'react';
import {
  Image, StatusBar, Text,
  TouchableOpacity, View,
} from 'react-native';
import { useForm, Controller, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';

import { Animations } from '../../../components/animations/Animations';
import { Button } from '../../../components/button/Button';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { CustomInput } from '../../../components/input/Input';
import { formStyles } from '../Login';
import { authSelector } from '../../../redux/selector/authSelector';
import { authActions } from '../../../redux/slice/auth/authSlice';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../../components/responsive/responsiveStyleWrapper';

export const NewPassword = ({ navigation, route }) => {
  const { email } = route.params || {};
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const dispatch = useDispatch();
  const authData = useSelector(authSelector);

  const {
    control,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm({
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  // Watch newPassword field
  const newPasswordValue = useWatch({
    control,
    name: 'newPassword',
  });

  const confirmPasswordValue = useWatch({
    control,
    name: 'confirmPassword',
  });

  // Dynamic schema using useMemo
  const passwordSchema = useMemo(() => yup.object().shape({
    newPassword: yup
      .string()
      .required('Please enter your new password')
      .min(6, 'Password must be at least 6 characters')
      .max(20, 'Password cannot exceed 20 characters')
      .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
      .matches(/[a-z]/, 'Must contain at least one lowercase letter')
      .matches(/[0-9]/, 'Must contain at least one number')
      .matches(/[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]+/, 'Must include one special character'),
    confirmPassword: yup
      .string()
      .required('Please confirm your password')
      .oneOf([newPasswordValue], 'Passwords must match'),
  }), [newPasswordValue]);


  // Reset resolver whenever schema changes
  useEffect(() => {
    if (confirmPasswordValue?.length > 0) {
      trigger('confirmPassword');
    }
  }, [confirmPasswordValue?.length, newPasswordValue, trigger]);

  const onSubmit = async (data) => {
    const payload = {
      email,
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
    };

    try {
      dispatch(authActions.update_forgot_password(payload));
    } catch (error) {
      Toast.show({
        position: 'bottom',
        type: 'error',
        text1: error?.message || 'Network error occurred',
        visibilityTime: 2000,
      });
    }
  };

  useEffect(() => {
    if (authData?.data?.isChangePassword) {
      if (authData?.data?.status) {
        Toast.show({
          position: 'bottom',
          type: 'success',
          text1: authData.data?.message,
          visibilityTime: 2000,
          onHide: () => navigation.navigate('login'),
        });
      } else {
        Toast.show({
          position: 'bottom',
          type: 'error',
          text1: authData?.data?.message,
          visibilityTime: 2000,
        });
      }
      dispatch(authActions.reset());
    }
  }, [authData, dispatch, navigation]);

  return (
    <MainWrapper isDark={isDark}>
      <View>
        <StatusBar backgroundColor={isDark ? '#181826' : '#fff'} />
        <View style={styles.backButtonWrapper}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backButton, isDark ? styles.backButtonDark : styles.backButtonLight]}
          >
            <Image source={isDark
              ? require('../../../assets/icons/back_arrow_dark.png')
              : require('../../../assets/icons/back_arrow.png')} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.headerText, isDark ? styles.headerTextDark : styles.headerTextLight]}>
          Set New Password
        </Text>

        <View style={styles.paraTextWrapper}>
          <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>
            Please set your new password
          </Text>
        </View>

        <View style={formStyles.form}>
          <Animations.fade duration={500} style={formStyles.formAnimation}>
            <Fragment>
              <Controller
                control={control}
                name="newPassword"
                rules={{
                  validate: async (val) => {
                    try {
                      await passwordSchema.validateAt('newPassword', { newPassword: val });
                      return true;
                    } catch (err) {
                      return err.message;
                    }
                  },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <CustomInput
                    placeholder="New password"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    secureTextEntry
                    error={errors?.newPassword?.message}
                    showPasswordStrength
                  />
                )}
              />
              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  validate: async (val) => {
                    try {
                      await passwordSchema.validateAt('confirmPassword', { confirmPassword: val });
                      return true;
                    } catch (err) {
                      return err.message;
                    }
                  },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <CustomInput
                    placeholder="Confirm password"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    secureTextEntry
                    error={errors?.confirmPassword?.message}
                    showPasswordStrength
                  />
                )}
              />
            </Fragment>
          </Animations.fade>

          <View style={formStyles.submitWrap}>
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
  backButtonWrapper: { marginBottom: 24 },
  backButton: {
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    borderRadius: 12,
    width: 41,
    height: 41,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonLight: { backgroundColor: '#fff' },
  backButtonDark: { backgroundColor: 'rgba(47, 47, 63, 1)' },
  headerText: {
    fontSize: 24,
    textAlign: 'center',
    fontFamily: 'Lexend-Bold',
    fontWeight: '600',
    lineHeight: 29.43,
  },
  headerTextLight: { color: 'rgba(37, 37, 56, 1)' },
  headerTextDark: { color: '#fff' },
  paraTextWrapper: {
    paddingTop: 8,
    paddingBottom: 16,
    maxWidth: '70%',
    alignSelf: 'center',
  },
  paraText: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Montserrat-Regular',
  },
  paraTextLight: { color: 'rgba(89, 89, 99, 1)' },
  paraTextDark: { color: 'rgba(242, 242, 242, 1)' },
});
