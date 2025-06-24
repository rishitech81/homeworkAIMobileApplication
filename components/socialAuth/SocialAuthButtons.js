import React from 'react';
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native';

export const SocialAuthButtons = ({ darkMode = false, onGoogleSignIn }) => {
    return (
        <View style={styles.socialButtonsContainer}>
            <View style={styles.buttonsRow}>
                <TouchableOpacity
                    style={[styles.socialButton, darkMode && styles.socialButtonDark]}
                    onPress={() => {
                        if (onGoogleSignIn && typeof onGoogleSignIn === 'function') {
                            onGoogleSignIn();
                        }
                    }}
                >
                    <Image
                        source={require('../../assets/logo/google.png')}
                        style={{height:24,width:24}}
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.socialButton, darkMode && styles.socialButtonDark]}
                    onPress={() => console.log('Apple auth')}
                >
                    <Image
                        source={require('../../assets/logo/apple.png')}
                        style={styles.socialIcon}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    socialButtonsContainer: {
        marginTop: 0,
        alignItems: 'center',
        gap: 16,
    },
    socialText: {
        fontFamily: 'Lexend-Light',
        fontSize: 13,
        color: '#595963',
    },
    socialTextDark: {
        color: '#F2F2F2',
    },
    buttonsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    socialButton: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 3,
        backgroundColor: 'white',
        height: 42,
        width: 42,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 120,
        borderWidth: 1,
        borderColor: '#f2f2f2',
    },
    socialButtonDark: {
        backgroundColor: '#2F2F3F',
        borderColor: '#3D3D4E',
    },
});
