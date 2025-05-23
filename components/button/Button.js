import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { buttonStyles } from './Button.styles';

export const Button = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary', // 'primary' | 'secondary' | etc.
  darkMode = false,
}) => {
  return (
    <TouchableOpacity
      style={[
        buttonStyles.button,
        buttonStyles[`button_${variant}`],
        darkMode && buttonStyles[`button_${variant}_dark`],
        disabled && buttonStyles.button_disabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      <Text style={buttonStyles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
};
