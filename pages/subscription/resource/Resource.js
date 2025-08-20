import { Fragment, useEffect, useRef, useState } from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { Image, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const Resource = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const bottomSheetRef = useRef(null);
    const navigation = useNavigation();
    const [showSheet, setShowSheet] = useState(false);

    useEffect(() => {
        const checkFirstTimeUser = async () => {
            try {
                const hasSeenSheet = await AsyncStorage.getItem('@hasSeenResourceSheet');
                if (!hasSeenSheet) {
                    setShowSheet(true);
                    bottomSheetRef.current?.open();
                    await AsyncStorage.setItem('@hasSeenResourceSheet', 'true');
                }
            } catch (error) {
                console.error('Error checking first time user:', error);
            }
        };

        checkFirstTimeUser();
    }, []);

    const onClose = () => {
        setShowSheet(false);
    };

    // Combine base styles with dark mode styles conditionally
    const getStyle = (baseStyle, darkStyle) => [
        baseStyle,
        isDark && darkStyle,
    ];

    if (!showSheet) {return null;}

    return (
        <Fragment>
            <RBSheet
                ref={bottomSheetRef}
                closeOnPressBack
                closeOnPressMask
                dragOnContent={false}
                draggable
                customStyles={{
                    container: getStyle(sheetStyles.container, sheetStyles.containerDark),
                    draggableIcon: sheetStyles.draggableIcon,
                }}
                onClose={onClose}
            >
                <View style={getStyle(styles.container, styles.containerDark)}>
                    <View style={styles.textContainer}>
                        <View style={styles.textWrapper}>
                            <Text style={getStyle(styles.infoText, styles.infoTextDark)}>
                                Current Plan
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity style={{ borderWidth: 1.25, borderColor: '#FF7F23', height: 50, borderRadius: 27, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginHorizontal: 'auto', width: '40%' }}>
                        <Text style={{ color: '#FF7F23', fontFamily: 'Lexend-Medium', fontSize: 15 }}>Pro</Text>
                        <Image source={require('../../../assets/icons/star.png')} style={{ height: 30, width: 30 }} />
                    </TouchableOpacity>
                    <View style={{ backgroundColor: isDark ? '#2F2F3F' : 'rgba(255, 246, 231, 0.5)', borderRadius: 18, borderWidth: 1, borderColor: isDark ? 'rgba(165, 165, 165, 0.25)' : 'transparent', padding: 19, flexDirection: 'column', gap: 12, marginVertical: 16 }}>
                        <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ color: isDark ? '#F2F2F2' : '#312F34', fontSize: 13, fontFamily: 'Lexend-Light', lineHeight: 24 }}>Tokens Balance</Text>
                            <Text style={{ color: isDark ? '#F2F2F2' : '#312F34', fontFamily: 'Lexend-Medium', fontSize: 14, lineHeight: 24 }}>100k/285k</Text>
                        </View>
                        <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ color: isDark ? '#F2F2F2' : '#312F34', fontSize: 13, fontFamily: 'Lexend-Light', lineHeight: 24 }}>Storage</Text>
                            <Text style={{ color: isDark ? '#F2F2F2' : '#312F34', fontFamily: 'Lexend-Medium', fontSize: 14, lineHeight: 24 }}>50mb/500mb</Text>
                        </View>
                        <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ color: isDark ? '#F2F2F2' : '#312F34', fontSize: 13, fontFamily: 'Lexend-Light', lineHeight: 24 }}>Features</Text>
                            <Text style={{ color: isDark ? '#F2F2F2' : '#312F34', fontFamily: 'Lexend-Medium', fontSize: 14, lineHeight: 24 }}>PPT Scan, Book Scan</Text>
                        </View>
                    </View>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity onPress={() => {
                            bottomSheetRef.current?.close();
                            navigation.navigate('myPlan');
                        }} style={getStyle(styles.cancelButton, styles?.cancelButtonDark)}>
                            <Text style={getStyle(styles.cancelButtonText, styles?.cancelButtonTextDark)}>View Plan</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            bottomSheetRef.current?.close();
                            navigation.navigate('plans');
                        }} style={getStyle(styles.actionButton, styles.actionButtonDark)}>
                            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.actionButtonText}>Upgrade Plan</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </RBSheet>
        </Fragment>
    );
};

// Styles
const styles = StyleSheet.create({
    // Container styles
    container: {
        padding: 24,
        paddingTop: 12,
        flexDirection: 'column',
        gap: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    containerDark: {
        backgroundColor: '#2F2F3F',
    },

    // Text container styles
    textContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    textWrapper: {
        width: '60%',
    },
    infoText: {
        textAlign: 'center',
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        lineHeight: 18,
        color: '#312F34',
    },
    infoTextDark: {
        color: '#FFFFFF',
    },

    // Icon styles
    iconContainer: {
        height: 111,
        width: 111,
        backgroundColor: '#FFF6E7',
        borderRadius: 100,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainerDark: {
        backgroundColor: '#595963',
    },
    icon: {
        height: 64,
        width: 64,
        resizeMode: 'cover',
    },

    // Title styles
    titleContainer: {
        flexDirection: 'column',
        gap: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 24,
        color: '#000000',
        textAlign: 'center',
    },
    titleDark: {
        color: '#FFFFFF',
    },
    subtitle: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#595963',
    },
    subtitleDark: {
        color: '#F2F2F2',
    },

    // Button styles
    buttonContainer: {
        flexDirection: 'row',
        gap: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 27,
    },
    cancelButton: {
        backgroundColor: '#FFF6E7',
        width: '50%',
        height: 50,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    cancelButtonDark: {
        backgroundColor: '#494957',
    },
    cancelButtonText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#FF7F23',
        lineHeight: 29.43,
    },
    cancelButtonTextDark: {
        color: '#FF9446',
    },
    actionButton: {
        backgroundColor: '#FF7F23',
        width: '50%',
        height: 50,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    actionButtonDark: {
        backgroundColor: '#FF9446',
    },
    actionButtonText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#fff',
        lineHeight: 29.43,
    },
});

const sheetStyles = {
    container: {
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        height: 'auto',
        backgroundColor: '#fff',
    },
    containerDark: {
        backgroundColor: '#2F2F3F',
    },
    draggableIcon: {
        width: 63,
        height: 6,
        backgroundColor: '#D9D9D9',
    },
};
