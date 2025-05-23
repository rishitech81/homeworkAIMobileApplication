import { StyleSheet } from 'react-native';

export const toggleSwitchStyles = StyleSheet.create({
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
  toggleWrapper_light: {
    backgroundColor: 'rgba(245, 245, 245, 1)',
  },
  toggleWrapper_dark: {
    backgroundColor: '#2F2F3F',
  },
  toggleButton: {
    width: 120,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  toggleButton_active: {
    fontFamily: 'Lexend-Medium',
    fontSize: 14,
    lineHeight: 17.66,
  },
  toggleButton_inactive: {
    fontFamily: 'Montserrat',
    fontSize: 14,
    lineHeight: 17.66,
  },
  toggleButton_active_light: {
    color: '#FF7F23',
  },
  toggleButton_inactive_light: {
    color: '#252538',
  },
  toggleButton_active_dark: {
    color: '#FF9446',
  },
  toggleButton_inactive_dark: {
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
  toggleButtonAbsoluteBox_dark: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  toggleButtonAbsoluteBox_light: {
    backgroundColor: '#fff',
  },
});
