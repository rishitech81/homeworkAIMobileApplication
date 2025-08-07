// components/ErrorMessage.js

import { Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';

export const ErrorMessage = ({ message }) => {
  const theme = useSelector(themeSelector);
  const isDark = theme === 'dark';

  if (!message) {return null;}

  return (
    <Text style={[styles.errorText, isDark && styles.errorTextDark]}>
      {message}
    </Text>
  );
};

const styles = StyleSheet.create({
  errorText: {
    marginTop: 4,
    color: 'rgba(255, 65, 65, 1)',
    fontSize: 12,
    fontFamily: 'Lexend-Light',
    fontWeight: '300',
  },
  errorTextDark: {
    color: 'rgba(255, 65, 65, 1)',
  },
});
