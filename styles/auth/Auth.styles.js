import { StyleSheet } from 'react-native';

export const authStyles = StyleSheet.create({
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
  section: {
    gap: 16,
    marginBottom: 24,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
  },
  forgotPassword: {
    fontFamily: 'Montserrat',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 17.66,
  },
  forgotPassword_dark: {
    color: '#F2F2F2',
  },
  forgotPassword_light: {
    color: '#595963',
  },
  termAndCondText: {
    textAlign: 'center',
    lineHeight: 18,
    fontFamily: 'Lexend-Light',
    fontSize: 12,
  },
  termAndCondText_dark: {
    color: '#F2F2F2',
  },
  termAndCondText_light: {
    color: '#595963',
  },
  termAndCond400: {
    fontFamily: 'Lexend-Regular',
  },
  termAndCondCapitalizeAndUnderline: {
    textTransform: 'capitalize',
    textDecorationLine: 'underline',
  },
});

export const loginStyles = {
  ...authStyles,
};

export const signupStyles = {
  ...authStyles,
};
