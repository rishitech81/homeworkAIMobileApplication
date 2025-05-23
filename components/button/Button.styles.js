import { StyleSheet } from 'react-native';

export const buttonStyles = StyleSheet.create({
  button: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 28,
  },
  button_primary: {
    backgroundColor: '#FF7F23',
  },
  button_primary_dark: {
    backgroundColor: '#FF9446',
  },
  button_secondary: {
    backgroundColor: '#F5F5F5',
  },
  button_secondary_dark: {
    backgroundColor: '#2F2F3F',
  },
  button_disabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontFamily: 'Lexend-Medium',
    fontSize: 15,
    lineHeight: 29.43,
  },
});
