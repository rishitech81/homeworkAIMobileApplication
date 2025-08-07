import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';

export const PhoneInput = ({
    value,
    onChangeText,
    placeholder = 'Enter phone number',
    selectedCountry = { value: '+91' },
    onSelectCountry,
    disabled = false,
    success = false,
    error = false,
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';

    const getBorderColor = () => {
        if (error) { return 'rgba(165, 165, 165, 0.25)'; }
        if (success) { return 'rgba(165, 165, 165, 0.25)'; }
        if (isFocused) { return 'rgba(255, 127, 35, 0.25)'; }
        return 'rgba(165, 165, 165, 0.25)';
    };

    return (
        <View>
            <View
                style={[
                    styles.inputWrapper,
                    isDark && styles.inputDark,
                    {
                        borderColor: getBorderColor(),
                        opacity: disabled ? 0.6 : 1,
                    },
                ]}
            >
                {/* Country Code Picker */}
                <TouchableOpacity
                    onPress={onSelectCountry}
                    style={styles.countryPicker}
                    disabled={disabled}
                >
                    <Text style={[styles.dropdownText, isDark && styles.onlyInputDark]}>
                        {selectedCountry?.value}
                    </Text>
                    <Image
                        style={styles.dropdownIcon}
                        source={require('../../assets/icons/chevron_down.png')}
                    />
                </TouchableOpacity>

                {/* Phone Input */}
                <TextInput
                    style={[styles.input, isDark && styles.onlyInputDark]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={isDark ? '#85858b' : '#595963'}
                    keyboardType="phone-pad"
                    editable={!disabled}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />

                {/* Icons */}
                {success && <Image style={styles.imgStyle} source={require('../../assets/icons/success.png')} />}
                {error && <Image style={styles.imgStyle} source={require('../../assets/icons/at_risk.png')} />}
            </View>

            {/* Message below input */}
            {success && <Text style={styles.success}>{success}</Text>}
            {error && <Text style={styles.error}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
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
    countryPicker: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 8,
        marginRight: 8,
        height: 36,
        borderRightWidth: 1,
        borderColor: 'rgba(255, 127, 35, 0.25)',
    },
    dropdownText: {
        fontSize: 14,
        color: '#595963',
        fontFamily: 'Montserrat-Regular',
    },
    dropdownIcon: {
        width: 10,
        height: 10,
        resizeMode: 'contain',
        marginLeft: 6,
    },
    input: {
        flex: 1,
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    inputDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
        color: '#fff',
    },
    onlyInputDark: {
        color: '#fff',
    },
    imgStyle: {
        width: 15,
        height: 15,
        resizeMode: 'contain',
        marginLeft: 10,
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
});
