import { StyleSheet } from 'react-native';

export const inputStyles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 8,
    height: 56,
    paddingHorizontal: 16,
    fontFamily: 'Montserrat',
    fontSize: 14,
    lineHeight: 17.66,
  },
  input_light: {
    backgroundColor: '#fff',
    borderColor: 'rgba(165, 165, 165, 0.25)',
    color: 'rgba(47, 47, 63, 1)',
  },
  input_dark: {
    backgroundColor: 'rgba(47, 47, 63, 1)',
    borderColor: 'rgba(165, 165, 165, 0.25)',
    color: '#fff',
  },
  input_error: {
    borderColor: 'rgba(255, 65, 65, 1)',
  },
  passwordIconView: {
    position: 'absolute',
    right: 12,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'rgba(255, 65, 65, 1)',
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'Lexend',
    fontWeight: '300',
  },
  icon_light: {
    tintColor: '#595963',
  },
  icon_dark: {
    tintColor: '#F2F2F2',
  },
});
