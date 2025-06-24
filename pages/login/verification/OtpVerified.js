import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';

export const OtpVerified = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const navigation = useNavigation();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigation.navigate('login'); // Replace 'Login' with the actual route name if different
        }, 2000);

        return () => clearTimeout(timer); // Cleanup on unmount
    }, [navigation]);

    return (
        <MainWrapper style={styles?.main} isDark={isDark}>
            <Image style={styles.image} source={require('../../../assets/gif/verified.gif')} />
            <View>
                <Text style={[styles.headerText, isDark ? styles.headerTextDark : styles.headerTextLight]}>Verified</Text>
                <View style={styles.paraTextWrapper}>
                    <Text style={[styles.paraText, isDark ? styles.paraTextDark : styles.paraTextLight]}>
                        Congratulations! you have successfully unlocked a world of new opportunities and answers
                    </Text>
                </View>
            </View>
        </MainWrapper>
    );
};

const styles = StyleSheet.create({
    main: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    mainDark: {
        backgroundColor: '#181826',
    },
    mainLight: {
        backgroundColor: '#fff',
    },
    image: {
        height: 146,
        width: 146,
    },
    headerText: {
        fontSize: 24,
        textAlign: 'center',
        fontFamily: 'Lexend-Bold',
        fontWeight: '600',
        lineHeight: 29.43,
    },
    headerTextLight: {
        color: 'rgba(37, 37, 56, 1)',
    },
    headerTextDark: {
        color: '#fff',
    },
    paraTextWrapper: {
        paddingTop: 12,
        paddingBottom: 16,
        maxWidth: '60%',
        margin: 'auto',
    },
    paraText: {
        fontSize: 14,
        textAlign: 'center',
        fontFamily: 'Montserrat-Regular',
        lineHeight: 20,
    },
    paraTextLight: {
        color: 'rgba(89, 89, 99, 1)',
    },
    paraTextDark: {
        color: 'rgba(242, 242, 242, 1)',
    },
});
