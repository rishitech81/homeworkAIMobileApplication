import { Fragment, useEffect, useRef } from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { Image, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export const Trial = ({ open, onClose, line1 = '', line2 = '', notRedirected = false }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const bottomSheetRef = useRef(null);
    const navigation = useNavigation();

    useEffect(() => {
        if (open) {
            bottomSheetRef.current?.open();
        } else {
            bottomSheetRef.current?.close();
        }
    }, [open]);

    // Combine base styles with dark mode styles conditionally
    const getStyle = (baseStyle, darkStyle) => [
        baseStyle,
        isDark && darkStyle,
    ];

    return (
        <Fragment>
            <RBSheet
                ref={bottomSheetRef}
                closeOnPressBack={false}
                closeOnPressMask={false}
                draggable
                customStyles={{
                    container: getStyle(sheetStyles.container, sheetStyles.containerDark),
                    draggableIcon: sheetStyles.draggableIcon,
                }}
                onClose={()=>{
                    onClose();
                }}
            >
                <View style={getStyle(styles.container, styles.containerDark)}>
                    <View style={styles.textContainer}>
                        <View style={styles.textWrapper}>
                            <Text style={getStyle(styles.infoText, styles.infoTextDark)}>
                                {line1 ? line1 : 'Sorry! Your trial tokens have exhausted'}
                            </Text>
                        </View>
                    </View>
                    <View style={getStyle(styles.iconContainer, styles?.iconContainerDark)}>
                        <Image
                            source={isDark ? require('../../../assets/icons/face_down_dark.png') : require('../../../assets/icons/face_down.png')}
                            style={styles.icon}
                        />
                    </View>
                    <View style={styles.titleContainer}>
                        <Text style={getStyle(styles.title, styles.titleDark)}>
                            Unlock all features
                        </Text>
                        <Text style={getStyle(styles.subtitle, styles.subtitleDark)}>
                            {line2 ? line2 : 'Select a plan to continue'}
                        </Text>
                    </View>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity onPress={() => {
                            bottomSheetRef.current?.close();
                            onClose();
                            if (!notRedirected) {
                                navigation.navigate('root');
                            }
                        }} style={getStyle(styles.cancelButton, styles?.cancelButtonDark)}>
                            <Text style={getStyle(styles.cancelButtonText, styles?.cancelButtonTextDark)}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            bottomSheetRef.current?.close();
                            onClose();
                            navigation.navigate('plans');
                        }} style={getStyle(styles.actionButton, styles.actionButtonDark)}>
                            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.actionButtonText}>Select a Plan</Text>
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
        flexDirection: 'column',
        gap: 24,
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
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        lineHeight: 18,
        color: '#292929',
    },
    infoTextDark: {
        color: '#F2F2F2',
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
        textAlign:'center',
        color: '#595963',
    },
    subtitleDark: {
        color: '#F2F2F2',
    },

    // Button styles
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 27, // 51 - 24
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
