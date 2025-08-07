import { useState } from 'react';
import { View, TextInput, Text, Image, TouchableOpacity } from 'react-native';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { useSelector } from 'react-redux';
import { responsiveStyleWrapper } from '../responsive/responsiveStyleWrapper';

export const CustomInput = ({
  value,
  onChangeText,
  onPress,
  placeholder = 'Input text',
  disabled = false,
  success = false,
  error = false,
  secureTextEntry = false,
  showPasswordStrength = false,
  readOnly = false,
  eyeOff = false,
  inputStyle = {},
  boxStyle = {},
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false); // Visibility toggle state
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';

  const getBorderColor = () => {
    if (error) { return 'rgba(165, 165, 165, 0.25)'; }
    else if (success) { return 'rgba(165, 165, 165, 0.25)'; }
    else if (isFocused) { return 'rgba(255, 127, 35, 0.25)'; }
    else { return 'rgba(165, 165, 165, 0.25)'; }
  };

  return (
    <View>
      <View
        style={[
          styles.inputWrapper,
          isDark && styles.inputDark,
          // eslint-disable-next-line react-native/no-inline-styles
          {
            borderColor: getBorderColor(),
            opacity: disabled ? 0.6 : 1,
          },
          boxStyle,
        ]}
      >
        <TextInput
          style={[styles.input, isDark && styles.onlyInputDark, inputStyle && inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={isDark ? '#85858b' : '#595963'}
          editable={!disabled}
          readOnly={readOnly}
          secureTextEntry={secureTextEntry && !isPasswordVisible} // Toggle visibility
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onPress={onPress}
        />

        {/* Password eye toggle */}
        {(secureTextEntry && !eyeOff) && (
          <TouchableOpacity onPress={() => setIsPasswordVisible(prev => !prev)}>
            <Image
              source={
                isPasswordVisible
                  ? require('../../assets/icons/fluent_eye.png') // Eye open icon
                  : require('../../assets/icons/eye-hide.png') // Eye closed icon
              }
              // eslint-disable-next-line react-native/no-inline-styles
              style={[isDark && styles.passwordIconTintDark, { width: 20, height: 20, marginRight: error || success ? 10 : 0 }]}
            />
          </TouchableOpacity>
        )}

        {success && <Image style={styles?.imgStyle} source={require('../../assets/icons/success.png')} />}
        {error && <Image style={styles?.imgStyle} source={require('../../assets/icons/at_risk.png')} />}
      </View>

      {success && <Text style={styles.success}>{success}</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
      {showPasswordStrength && value?.length > 0 && secureTextEntry && (
        <Text style={[styles.strengthStyle, {
          color: getPasswordStrength(value).color,
        }]}>
          Password strength: {getPasswordStrength(value).label}
        </Text>
      )}
    </View>
  );
};

const styles = responsiveStyleWrapper({
  strengthStyle: {
    marginTop: 4,
    fontSize: 12,
    fontFamily: 'Lexend-Light',
  },
  imgStyle: {
    width: 15,
    height: 15,
    resizeMode: 'contain',
  },
  inputDark: {
    backgroundColor: 'rgba(47, 47, 63, 1)',
    color: '#fff',
  },
  onlyInputDark: {
    color: '#fff',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderColor: 'rgba(165, 165, 165, 0.25)',
  },
  input: {
    flex: 1,
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: '#595963',
  },
  success: {
    marginTop: 4,
    color: 'rgba(2, 188, 125, 1)',
    fontSize: 12,
    fontFamily: 'Lexend-Light',
    fontWeight: '300',
  },
  error: {
    marginTop: 4,
    color: 'rgba(255, 65, 65, 1)',
    fontSize: 12,
    fontFamily: 'Lexend-Light',
    fontWeight: '300',
  },
  passwordIconTintDark: {
    tintColor: '#fff',
  },
});


const getPasswordStrength = (password) => {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

  const conditionsMet = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;

  if (password.length < 6 || conditionsMet < 2) { return { label: 'Weak', color: 'rgba(255, 65, 65, 1)' }; }
  if (conditionsMet === 3) { return { label: 'Medium', color: 'rgba(255, 127, 35, 1)' }; }
  if (conditionsMet === 4 && password.length >= 8) { return { label: 'Strong', color: 'rgba(2, 188, 125, 1)' }; }

  return { label: 'Weak', color: 'rgba(255, 65, 65, 1)' };
};
